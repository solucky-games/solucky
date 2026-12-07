use anchor_lang::prelude::*;
use solana_sha256_hasher::hashv;

use crate::{
    constants::{GAME_SEED, ROULETTE, ROUND_SEED, SLOT_HASHES_ID},
    error::SoluckyError,
    events::RoundDrawn,
    state::{Game, Round, RoundStatus},
    utils::{
        bonus_part, carry_split, closest, fee_for, find_slot_hash, guess_outcome, payout_for,
        roulette_payout_for, weekend_minutes_left, weekly_for, Board,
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
    /// of it, when a weekend draw hits its weekly pot), and keeps what the
    /// winner and the fee leave of the pot.
    #[account(mut, seeds = [GAME_SEED, &round.kind.to_le_bytes()], bump = game.bump)]
    pub game: Account<'info, Game>,
    /// CHECK: the SlotHashes sysvar, read by hand because it is too large to
    /// deserialize on-chain.
    #[account(address = SLOT_HASHES_ID)]
    pub slot_hashes: UncheckedAccount<'info>,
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
    // The carry that joins the pot, the winners, and what the fee is a share
    // of; `None` when a Guess batch missed.
    let split = if round.kind == ROULETTE {
        round.drawn_number = (x % (u64::from(round.max_number) + 1)) as u32;
        let mut data = round_info.try_borrow_mut_data()?;
        let mut board = Board(&mut data[8 + Round::INIT_SPACE..]);
        // A round only exists once its first bet is placed, so there always
        // is a closest number, with at least one player on its top stake.
        round.winning_number = board
            .closest(round.drawn_number)
            .ok_or(SoluckyError::Overflow)?;
        let winners = board.ties(round.winning_number as usize);
        let each = roulette_payout_for(round.pot) / u64::from(winners);
        // At the weekend, one chance in the minutes it has left.
        let y = u64::from_le_bytes(randomness[8..16].try_into().unwrap());
        let hit = weekend_minutes_left(round.period).is_some_and(|left| y % u64::from(left) == 0);
        let weekly = if hit {
            weekly_for(game.carry) / u64::from(winners)
        } else {
            0
        };
        board.set_winners(winners, weekly);
        round.payout = each + weekly;
        let winners = u64::from(winners);
        // The fee is on the round's bets alone.
        Some((weekly * winners, winners, round.pot))
    } else if round.is_lottery() {
        // The closest number to a random one wins.
        round.drawn_number = (x % (u64::from(round.max_number) + 1)) as u32;
        let data = round_info.try_borrow_data()?;
        // A round only exists once its first ticket is sold, so there always
        // is a closest number.
        round.winning_number = closest(&data[8 + Round::INIT_SPACE..], round.drawn_number, None)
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

    let won = split.is_some();
    let (carry_in, carry_out) = if let Some((carry_in, winners, fee_base)) = split {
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
        (carry_in, carry_out)
    } else {
        (0, 0)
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
