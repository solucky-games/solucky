use anchor_lang::prelude::*;

use crate::{
    constants::BET_SEED,
    error::SoluckyError,
    state::{Bet, Round, RoundStatus},
    utils::Board,
};

/// Once a roulette round is drawn, anyone can close a bet that did not win:
/// its rent goes back to its owner. A winning bet is closed by `claim_bet`.
#[derive(Accounts)]
pub struct CloseBet<'info> {
    /// CHECK: the bet's round, pinned by `has_one = round` and the bet's
    /// seeds: drawn, or no data once it was pruned (only settled rounds are,
    /// and only this program can give the address data).
    pub round: UncheckedAccount<'info>,
    #[account(
        mut,
        close = owner,
        seeds = [BET_SEED, round.key().as_ref(), owner.key().as_ref()],
        bump = bet.bump,
        has_one = round,
        has_one = owner
    )]
    pub bet: Box<Account<'info, Bet>>,
    /// CHECK: the bet's owner, enforced by `has_one` above.
    #[account(mut)]
    pub owner: UncheckedAccount<'info>,
}

pub fn handle_close_bet(ctx: Context<CloseBet>) -> Result<()> {
    let round = &ctx.accounts.round;
    // Every winner of a pruned round was paid.
    if round.data_is_empty() {
        return Ok(());
    }
    require_keys_eq!(*round.owner, crate::ID, SoluckyError::RoundNotDrawn);
    let data = round.try_borrow_data()?;
    let state = Round::try_deserialize(&mut &data[..])?;
    match state.status {
        // Every winner of a settled round was paid too.
        RoundStatus::Settled => Ok(()),
        RoundStatus::Drawn => {
            let number = state.winning_number as usize;
            let board = Board(&data[8 + Round::INIT_SPACE..]);
            require!(
                ctx.accounts.bet.stakes[number] != board.top(number),
                SoluckyError::BetWon
            );
            Ok(())
        }
        _ => err!(SoluckyError::RoundNotDrawn),
    }
}
