use anchor_lang::prelude::*;

use crate::{
    constants::{CASHIER_SEED, CONFIG_SEED, GAME_SEED, ROULETTE, ROUND_SEED},
    instructions::buy_tickets::prepare_round,
    state::{Cashier, Config, Game, Round},
    utils::{pay_from_cashier, BOARD_LEN},
};

#[derive(Accounts)]
#[instruction(period: u32)]
pub struct OpenRound<'info> {
    /// Anyone (the crank). It fronts the round's rent, which the cashier
    /// pays back, so it only spends network fees.
    #[account(mut)]
    pub payer: Signer<'info>,
    /// Pays the rent of the round and its board.
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(seeds = [GAME_SEED, &[ROULETTE]], bump = game.bump)]
    pub game: Account<'info, Game>,
    /// The minute's round, opened as its first bet would open it.
    #[account(
        init_if_needed,
        payer = payer,
        space = (8 + Round::INIT_SPACE).max(round.data_len()),
        seeds = [ROUND_SEED, &[ROULETTE], &period.to_le_bytes()],
        bump
    )]
    pub round: Account<'info, Round>,
    pub system_program: Program<'info, System>,
}

/// Opens the roulette's round on sale before any bet does, so the wheel
/// spins every minute, bets or not: a round nobody bet on is drawn and
/// settled like any other, and pruned an hour later, its rent back to the
/// cashier. A round already open is left as it is.
pub fn handle_open_round(ctx: Context<OpenRound>, period: u32) -> Result<()> {
    let clock = Clock::get()?;
    let accounts = &mut *ctx.accounts;
    let opened = prepare_round(
        &mut accounts.round,
        &accounts.config,
        &accounts.game,
        ROULETTE,
        period,
        ctx.bumps.round,
        &clock,
    )?;
    if !opened {
        return Ok(());
    }

    // As `place_bets` opens one: the round gets its board, the cashier pays
    // its rent and gives back what the payer fronted for the fields.
    let round_info = accounts.round.to_account_info();
    let rent = Rent::get()?;
    let round_len = 8 + Round::INIT_SPACE + BOARD_LEN;
    let base_rent = rent.minimum_balance(8 + Round::INIT_SPACE);
    round_info.resize(round_len)?;
    let cashier = accounts.cashier.to_account_info();
    pay_from_cashier(
        &cashier,
        &round_info,
        rent.minimum_balance(round_len) - base_rent,
    )?;
    pay_from_cashier(&cashier, &accounts.payer.to_account_info(), base_rent)?;
    Ok(())
}
