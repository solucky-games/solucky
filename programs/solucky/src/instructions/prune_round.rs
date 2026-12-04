use anchor_lang::prelude::*;

use crate::{
    constants::{GAME_SEED, PRUNE_DELAY_SECONDS, ROULETTE, ROUND_SEED},
    error::SoluckyError,
    events::RoundPruned,
    state::{Game, Round, RoundStatus},
};

/// Anyone can close a settled roulette round an hour after it ends. A
/// roulette round opens every minute; its rent, which the weekly pot paid for
/// whoever opened it, goes back to the weekly pot instead of staying locked
/// in an old record. Its bets can still be closed afterwards.
#[derive(Accounts)]
pub struct PruneRound<'info> {
    #[account(
        mut,
        close = game,
        seeds = [ROUND_SEED, &round.kind.to_le_bytes(), &round.period.to_le_bytes()],
        bump = round.bump
    )]
    pub round: Account<'info, Round>,
    #[account(mut, seeds = [GAME_SEED, &round.kind.to_le_bytes()], bump = game.bump)]
    pub game: Account<'info, Game>,
}

pub fn handle_prune_round(ctx: Context<PruneRound>) -> Result<()> {
    let clock = Clock::get()?;
    let round = &ctx.accounts.round;
    require!(round.kind == ROULETTE, SoluckyError::NotPrunable);
    require!(
        round.status == RoundStatus::Settled,
        SoluckyError::RoundNotSettled
    );
    require!(round.fee_collected, SoluckyError::FeeNotCollected);
    // Roulette rounds always have an end.
    let ends_at = round.ends_at().ok_or(SoluckyError::NotPrunable)?;
    require!(
        clock.unix_timestamp >= ends_at.saturating_add(PRUNE_DELAY_SECONDS),
        SoluckyError::PruneTooEarly
    );

    // The pot was paid out, so the round holds its rent alone; `close` moves
    // all of it to the game after this, which counts it in the weekly pot.
    let rent = round.get_lamports();
    let game = &mut ctx.accounts.game;
    game.carry = game.carry.checked_add(rent).ok_or(SoluckyError::Overflow)?;

    emit!(RoundPruned {
        kind: round.kind,
        period: round.period,
        rent,
    });
    Ok(())
}
