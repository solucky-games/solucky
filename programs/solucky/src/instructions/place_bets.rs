use anchor_lang::{
    prelude::*,
    system_program::{allocate, assign, Allocate, Assign},
};
use solana_sha256_hasher::hashv;

use crate::{
    constants::{
        BET_SEED, CASHIER_SEED, CONFIG_SEED, GAME_SEED, MAX_BET_ENTRIES, POCKETS, ROULETTE,
        ROUND_SEED,
    },
    error::SoluckyError,
    events::BetPlaced,
    instructions::buy_tickets::prepare_round,
    state::{Bet, Cashier, Config, Game, Purse, Round, Stake},
    utils::{is_valid_country, pay_from_cashier, Board, BOARD_LEN},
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
    #[account(seeds = [GAME_SEED, &[ROULETTE]], bump = game.bump)]
    pub game: Account<'info, Game>,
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

/// Stakes chips on numbers of the roulette's round on sale: each entry
/// puts its stake on every number of its mask, on top of what the player
/// already has there. The whole call must reach the round's minimum bet.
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
            stakes: [0; POCKETS],
            bump,
        })
    };

    let mut staked: u64 = 0;
    {
        let mut data = round_info.try_borrow_mut_data()?;
        let mut board = Board(&mut data[8 + Round::INIT_SPACE..]);
        for entry in &bets {
            require!(
                entry.stake > 0 && entry.mask != 0 && entry.mask >> POCKETS == 0,
                SoluckyError::InvalidBet
            );
            for n in (0..POCKETS).filter(|n| entry.mask >> n & 1 == 1) {
                let stake = bet.stakes[n]
                    .checked_add(entry.stake)
                    .ok_or(SoluckyError::Overflow)?;
                bet.stakes[n] = stake;
                board.raise(n, stake);
                staked = staked
                    .checked_add(entry.stake)
                    .ok_or(SoluckyError::Overflow)?;
            }
        }
    }
    require!(staked >= round.ticket_price, SoluckyError::BetTooLow);
    bet.try_serialize(&mut &mut bet_info.try_borrow_mut_data()?[..])?;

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
