use anchor_lang::{
    prelude::*,
    system_program::{allocate, assign, Allocate, Assign},
};
use solana_sha256_hasher::hashv;

use crate::{
    constants::{
        BANK_RISK_BPS, BANK_SEED, BET_SEED, CASHIER_SEED, CONFIG_SEED, GAME_SEED, JACKPOT_BPS,
        MAX_BET_ENTRIES, POCKETS, ROULETTE, ROUND_SEED,
    },
    error::SoluckyError,
    events::BetPlaced,
    instructions::buy_tickets::prepare_round,
    state::{Bank, Bet, Cashier, Config, Game, Purse, Round, Stake},
    utils::{bonus_part, is_valid_country, odds_win, pay_from_cashier, share, Board, BOARD_LEN},
};

#[derive(Accounts)]
#[instruction(period: u32)]
pub struct PlaceBets<'info> {
    /// The purse's owner or its browser key. It fronts the rent of a round
    /// it opens, which the cashier pays back, so it only spends network fees.
    #[account(mut)]
    pub buyer: Signer<'info>,
    /// Pays for the bets, bonus chips first; the bet is its owner's.
    #[account(mut)]
    pub purse: Account<'info, Purse>,
    /// Pays the rent of the bet and of a new round's board.
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    /// Its carry is the jackpot, which takes `JACKPOT_BPS` of every bet.
    #[account(mut, seeds = [GAME_SEED, &[ROULETTE]], bump = game.bump)]
    pub game: Account<'info, Game>,
    /// The house's side: takes the chips staked and holds the worst case.
    #[account(mut, seeds = [BANK_SEED], bump = bank.bump)]
    pub bank: Account<'info, Bank>,
    /// Opened by the round's first bet, which also adds its board.
    #[account(
        init_if_needed,
        payer = buyer,
        space = (8 + Round::INIT_SPACE).max(round.data_len()),
        seeds = [ROUND_SEED, &[ROULETTE], &period.to_le_bytes()],
        bump
    )]
    pub round: Account<'info, Round>,
    /// CHECK: the owner's bet in this round (`["bet", round, owner]`),
    /// checked and opened by hand because its owner is the purse's.
    #[account(mut)]
    pub bet: UncheckedAccount<'info>,
    pub system_program: Program<'info, System>,
}

/// Stakes chips on numbers of the roulette's round on sale, against the
/// house: each entry stakes its chips on the numbers of its mask and wins
/// its odds (`odds_win`) if the ball stops on one of them. The whole call
/// must reach the round's minimum bet, and the bank must be able to pay the
/// round's worst case.
pub fn handle_place_bets(
    ctx: Context<PlaceBets>,
    period: u32,
    bets: Vec<Stake>,
    country: [u8; 2],
) -> Result<()> {
    require!(
        !bets.is_empty() && bets.len() <= usize::from(MAX_BET_ENTRIES),
        SoluckyError::InvalidBet
    );
    require!(is_valid_country(&country), SoluckyError::InvalidCountry);
    let clock = Clock::get()?;
    let program_id = ctx.program_id;
    let accounts = &mut *ctx.accounts;
    accounts
        .purse
        .check_player(accounts.buyer.key, clock.unix_timestamp)?;
    let owner = accounts.purse.owner;

    let opened = prepare_round(
        &mut accounts.round,
        &accounts.config,
        &accounts.game,
        ROULETTE,
        period,
        ctx.bumps.round,
        &clock,
    )?;
    let round = &mut accounts.round;
    let round_key = round.key();
    let round_info = round.to_account_info();
    let rent = Rent::get()?;

    // A new round gets its board.
    let round_len = 8 + Round::INIT_SPACE + BOARD_LEN;
    let base_rent = rent.minimum_balance(8 + Round::INIT_SPACE);
    if opened {
        round_info.resize(round_len)?;
    }
    require!(
        round_info.data_len() == round_len,
        SoluckyError::RoundNotOpen
    );

    // The player's bet in this round, opened by their first stake.
    let bet_info = accounts.bet.to_account_info();
    let (address, bump) =
        Pubkey::find_program_address(&[BET_SEED, round_key.as_ref(), owner.as_ref()], program_id);
    require_keys_eq!(bet_info.key(), address, SoluckyError::WrongTicketAccount);
    let mut bet_rent = 0;
    let mut bet = if bet_info.owner == program_id {
        Box::new(Bet::try_deserialize(&mut &bet_info.try_borrow_data()?[..])?)
    } else {
        let space = 8 + Bet::INIT_SPACE;
        // Less what someone may have sent to the address first. The cashier
        // pays it at the end: lamports moved by hand before a system call
        // would unbalance that call.
        bet_rent = rent
            .minimum_balance(space)
            .saturating_sub(bet_info.lamports());
        let seeds: &[&[u8]] = &[BET_SEED, round_key.as_ref(), owner.as_ref(), &[bump]];
        allocate(
            CpiContext::new_with_signer(
                System::id(),
                Allocate {
                    account_to_allocate: bet_info.clone(),
                },
                &[seeds],
            ),
            space as u64,
        )?;
        assign(
            CpiContext::new_with_signer(
                System::id(),
                Assign {
                    account_to_assign: bet_info.clone(),
                },
                &[seeds],
            ),
            program_id,
        )?;
        Box::new(Bet {
            round: round_key,
            owner,
            country,
            wins: [0; POCKETS],
            staked: 0,
            bonus: 0,
            bump,
        })
    };

    let mut staked: u64 = 0;
    let risen = {
        let mut data = round_info.try_borrow_mut_data()?;
        let mut board = Board(&mut data[8 + Round::INIT_SPACE..]);
        let worst = board.worst();
        for entry in &bets {
            require!(
                entry.stake > 0 && entry.mask != 0 && entry.mask >> POCKETS == 0,
                SoluckyError::InvalidBet
            );
            let win = odds_win(entry.stake, entry.mask.count_ones(), round.fee_bps)?;
            for n in (0..POCKETS).filter(|n| entry.mask >> n & 1 == 1) {
                bet.wins[n] = bet.wins[n].checked_add(win).ok_or(SoluckyError::Overflow)?;
                board.add(n, win)?;
            }
            staked = staked
                .checked_add(entry.stake)
                .ok_or(SoluckyError::Overflow)?;
        }
        board.worst() - worst
    };
    require!(staked >= round.ticket_price, SoluckyError::BetTooLow);

    round.ticket_count = round
        .ticket_count
        .checked_add(1)
        .ok_or(SoluckyError::Overflow)?;
    round.pot = round
        .pot
        .checked_add(staked)
        .ok_or(SoluckyError::Overflow)?;
    let entries: Vec<u8> = bets
        .iter()
        .flat_map(|entry| [&entry.mask.to_le_bytes()[..], &entry.stake.to_le_bytes()].concat())
        .collect();
    round.entropy = hashv(&[
        &round.entropy,
        owner.as_ref(),
        &entries,
        &clock.slot.to_le_bytes(),
    ])
    .to_bytes();
    let bonus = accounts.purse.spend(staked, true)?;
    round.bonus += bonus;
    bet.staked += staked;
    bet.bonus += bonus;
    bet.try_serialize(&mut &mut bet_info.try_borrow_mut_data()?[..])?;

    // The jackpot takes its share in the stake's own mix; the bank the rest
    // of the chips (the rest of the bonus burns: a win pays it back as
    // bonus). The bank must cover the worst case, all it owes included.
    let jackpot = share(staked, JACKPOT_BPS);
    let jackpot_bonus = bonus_part(jackpot, staked, bonus);
    round.fee += jackpot;
    let game = &mut accounts.game;
    game.carry += jackpot;
    game.carry_bonus += jackpot_bonus;
    let bank = &mut accounts.bank;
    bank.chips = bank
        .chips
        .checked_add(staked - bonus - (jackpot - jackpot_bonus))
        .ok_or(SoluckyError::Overflow)?;
    bank.held = bank.held.checked_add(risen).ok_or(SoluckyError::Overflow)?;
    require!(
        bank.held <= share(bank.chips, BANK_RISK_BPS),
        SoluckyError::BankLimit
    );
    let pot = round.pot;

    // After the last system call: the cashier pays the bet's rent and a new
    // round's board, and gives back what the buyer paid for its fields.
    let cashier = accounts.cashier.to_account_info();
    pay_from_cashier(&cashier, &bet_info, bet_rent)?;
    if opened {
        pay_from_cashier(
            &cashier,
            &round_info,
            rent.minimum_balance(round_len) - base_rent,
        )?;
        pay_from_cashier(&cashier, &accounts.buyer.to_account_info(), base_rent)?;
    }

    emit!(BetPlaced {
        period,
        owner,
        country,
        bets,
        staked,
        pot,
    });
    Ok(())
}
