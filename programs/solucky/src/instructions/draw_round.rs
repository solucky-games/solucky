use anchor_lang::prelude::*;
use solana_sha256_hasher::hashv;

use crate::{
    constants::{
        BANK_SEED, GAME_SEED, JACKPOT_ODDS, POCKETS, ROULETTE, ROUND_SEED, SLOT_HASHES_ID,
    },
    error::SoluckyError,
    events::RoundDrawn,
    state::{Bank, Game, Round, RoundStatus},
    utils::{
        bonus_part, carry_split, closest, fee_for, find_slot_hash, guess_outcome, jackpot_for,
        payout_for, Board, BOARD_LEN,
    },
};

/// Anyone can draw a closed round once its pinned slot has passed.
#[derive(Accounts)]
pub struct DrawRound<'info> {
    #[account(
        mut,
        seeds = [ROUND_SEED, &round.kind.to_le_bytes(), &round.period.to_le_bytes()],
        bump = round.bump
    )]
    pub round: Account<'info, Round>,
    /// Hands its carry to the round when a winner is found (the roulette 90%
    /// of it, when a spin hits its jackpot), and keeps what the winner and the
    /// fee leave of the pot.
    #[account(mut, seeds = [GAME_SEED, &round.kind.to_le_bytes()], bump = game.bump)]
    pub game: Account<'info, Game>,
    /// CHECK: the SlotHashes sysvar, read by hand because it is too large to
    /// deserialize on-chain.
    #[account(address = SLOT_HASHES_ID)]
    pub slot_hashes: UncheckedAccount<'info>,
    /// The roulette's bank, which only holds what the spin owes from now on;
    /// the other games leave it out.
    #[account(mut, seeds = [BANK_SEED], bump = bank.bump)]
    pub bank: Option<Account<'info, Bank>>,
}

pub fn handle_draw_round(ctx: Context<DrawRound>) -> Result<()> {
    let clock = Clock::get()?;
    let round_key = ctx.accounts.round.key();
    let round_info = ctx.accounts.round.to_account_info();
    let round = &mut ctx.accounts.round;
    require!(
        round.status == RoundStatus::Closed,
        SoluckyError::RoundNotClosed
    );
    require!(
        clock.slot > round.target_slot,
        SoluckyError::TargetSlotNotReached
    );

    let (slot, slot_hash) = {
        let data = ctx.accounts.slot_hashes.try_borrow_data()?;
        find_slot_hash(&data, round.target_slot).ok_or(SoluckyError::RandomnessUnavailable)?
    };

    let randomness = hashv(&[
        &round.entropy,
        &slot_hash,
        &slot.to_le_bytes(),
        round_key.as_ref(),
    ])
    .to_bytes();
    let x = u64::from_le_bytes(randomness[..8].try_into().unwrap());
    round.draw_slot = slot;
    round.slot_hash = slot_hash;
    round.randomness = randomness;

    let game = &mut ctx.accounts.game;
    let (won, carry_in, carry_out) = if round.kind == ROULETTE {
        let bank = ctx
            .accounts
            .bank
            .as_deref_mut()
            .ok_or(SoluckyError::WrongBank)?;
        let mut data = round_info.try_borrow_mut_data()?;
        let jackpot = draw_roulette(round, &mut data, game, bank, &randomness)?;
        (round.payout > 0, jackpot, 0)
    } else {
        // The carry that joins the pot, the winners, and what the fee is a share
        // of; `None` when a Guess batch missed.
        let split = if round.is_lottery() {
            // The closest number to a random one wins.
            round.drawn_number = (x % (u64::from(round.max_number) + 1)) as u32;
            let data = round_info.try_borrow_data()?;
            // A round only exists once its first ticket is sold, so there always
            // is a closest number.
            round.winning_number =
                closest(&data[8 + Round::INIT_SPACE..], round.drawn_number, None)
                    .ok_or(SoluckyError::Overflow)?;
            lottery_split(round, game.carry)?
        } else if let Some(index) =
            guess_outcome(x, round.checked, round.sealed_count, round.max_number)
        {
            round.winning_index = index;
            // The next Guess round goes on sale at once.
            game.current_round = game
                .current_round
                .checked_add(1)
                .ok_or(SoluckyError::Overflow)?;
            lottery_split(round, game.carry)?
        } else {
            // Not this time: those numbers are out, the round goes on.
            round.checked = round.sealed_count;
            round.status = RoundStatus::Open;
            None
        };

        if let Some((carry_in, winners, fee_base)) = split {
            // The carry brings its bonus chips with it.
            let carry_in_bonus = bonus_part(carry_in, game.carry, game.carry_bonus);
            let pot = round
                .pot
                .checked_add(carry_in)
                .ok_or(SoluckyError::Overflow)?;
            let bonus = round.bonus + carry_in_bonus;
            let fee = fee_for(fee_base, round.fee_bps);
            // Each winner is paid in the pot's own mix of chips and bonus.
            round.payout_bonus = bonus_part(round.payout, pot, bonus);
            // The winners' share is at most 80% and the fee 20%, so both fit in
            // the pot.
            let (carry_out, carry_out_bonus) = carry_split(
                pot,
                bonus,
                round.payout * winners,
                round.payout_bonus * winners,
                fee,
            );
            round.pot = pot;
            round.bonus = bonus;
            round.fee = fee;
            round.status = RoundStatus::Drawn;
            game.carry = game.carry - carry_in + carry_out;
            game.carry_bonus = game.carry_bonus - carry_in_bonus + carry_out_bonus;
            (true, carry_in, carry_out)
        } else {
            (false, 0, 0)
        }
    };

    emit!(RoundDrawn {
        kind: round.kind,
        period: round.period,
        slot,
        slot_hash,
        randomness,
        won,
        drawn_number: round.drawn_number,
        winning_index: round.winning_index,
        winning_number: round.winning_number,
        carry_in,
        payout: round.payout,
        fee: round.fee,
        carry_out,
    });
    Ok(())
}

/// The lotteries and Guess: the game's whole carry joins the pot, and the
/// one winner takes 80% of it.
fn lottery_split(round: &mut Round, carry: u64) -> Result<Option<(u64, u64, u64)>> {
    let pot = round.pot.checked_add(carry).ok_or(SoluckyError::Overflow)?;
    round.payout = payout_for(pot);
    Ok(Some((carry, 1, pot)))
}

/// The roulette: the ball stops on the drawn number, and every bet on it wins
/// its odds from the bank, which no longer holds the rest of the worst case.
/// One spin in `JACKPOT_ODDS` with winning bets also hits the jackpot (the
/// game's carry): they share 90% of it, by what they win. Returns the jackpot
/// paid.
fn draw_roulette(
    round: &mut Round,
    data: &mut [u8],
    game: &mut Game,
    bank: &mut Bank,
    randomness: &[u8; 32],
) -> Result<u64> {
    // A board of another size predates the bank.
    require!(
        data.len() == 8 + Round::INIT_SPACE + BOARD_LEN,
        SoluckyError::RoundNotOpen
    );
    let mut board = Board(&mut data[8 + Round::INIT_SPACE..]);
    let x = u64::from_le_bytes(randomness[..8].try_into().unwrap());
    let number = (x % POCKETS as u64) as u32;
    round.drawn_number = number;
    round.winning_number = number;
    let owed = board.owed(number as usize);
    bank.held = bank
        .held
        .checked_sub(board.worst() - owed)
        .ok_or(SoluckyError::Overflow)?;
    round.payout = owed;
    let y = u64::from_le_bytes(randomness[8..16].try_into().unwrap());
    let jackpot = if owed > 0 && y % JACKPOT_ODDS == 0 {
        let jackpot = jackpot_for(game.carry);
        let bonus = bonus_part(jackpot, game.carry, game.carry_bonus);
        game.carry -= jackpot;
        game.carry_bonus -= bonus;
        board.set_jackpot(jackpot, bonus);
        jackpot
    } else {
        0
    };
    // Nothing to pay: the round is settled at once.
    round.status = if owed > 0 {
        RoundStatus::Drawn
    } else {
        RoundStatus::Settled
    };
    Ok(jackpot)
}
