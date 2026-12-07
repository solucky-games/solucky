use anchor_lang::prelude::*;

use crate::{
    constants::{CASHIER_SEED, PRUNE_DELAY_SECONDS, ROULETTE, ROUND_SEED},
    error::SoluckyError,
    events::RoundPruned,
    state::{Cashier, Round, RoundStatus},
};

/// Anyone can close a settled roulette round an hour after it ends. A
/// roulette round opens every minute; its rent, which the cashier paid, goes
/// back to the cashier instead of staying locked in an old record. Its bets
/// can still be closed afterwards.
#[derive(Accounts)]
pub struct PruneRound<'info> {
    #[account(
        mut,
        close = cashier,
        seeds = [ROUND_SEED, &round.kind.to_le_bytes(), &round.period.to_le_bytes()],
        bump = round.bump
    )]
    pub round: Account<'info, Round>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
}

pub fn handle_prune_round(ctx: Context<PruneRound>) -> Result<()> {
    let clock = Clock::get()?;
    let round = &ctx.accounts.round;
    require!(round.kind == ROULETTE, SoluckyError::NotPrunable);
    require!(
        round.status == RoundStatus::Settled,
        SoluckyError::RoundNotSettled
    );
    // Roulette rounds always have an end.
    let ends_at = round.ends_at().ok_or(SoluckyError::NotPrunable)?;
    require!(
        clock.unix_timestamp >= ends_at.saturating_add(PRUNE_DELAY_SECONDS),
        SoluckyError::PruneTooEarly
    );

    // The round holds its rent alone; `close` moves it to the cashier.
    let rent = round.get_lamports();

    emit!(RoundPruned {
        kind: round.kind,
        period: round.period,
        rent,
    });
    Ok(())
}
