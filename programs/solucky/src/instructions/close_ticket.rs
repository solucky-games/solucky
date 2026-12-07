use anchor_lang::prelude::*;

use crate::{
    constants::{CASHIER_SEED, TICKET_SEED},
    error::SoluckyError,
    state::{Cashier, Round, RoundStatus, Ticket},
};

/// Once a round is settled, anyone can close its tickets: their rent goes
/// back to the cashier, which paid it. The round keeps the totals and the
/// winner, until a roulette round is pruned; its tickets can still be closed
/// then.
#[derive(Accounts)]
pub struct CloseTicket<'info> {
    /// CHECK: the ticket's round, pinned by `has_one = round` and the
    /// ticket's seeds: a settled round, or no data once it was pruned (only
    /// settled rounds are, and only this program can give the address data).
    pub round: UncheckedAccount<'info>,
    #[account(
        mut,
        close = cashier,
        seeds = [TICKET_SEED, round.key().as_ref(), &ticket.number.to_le_bytes()],
        bump = ticket.bump,
        has_one = round
    )]
    pub ticket: Account<'info, Ticket>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
}

pub fn handle_close_ticket(ctx: Context<CloseTicket>) -> Result<()> {
    let round = &ctx.accounts.round;
    // Lamports anyone sends to a pruned round's address don't bring it back:
    // it is pruned as long as it holds no data.
    if round.data_is_empty() {
        return Ok(());
    }
    require_keys_eq!(*round.owner, crate::ID, SoluckyError::RoundNotSettled);
    let round = Round::try_deserialize(&mut &round.try_borrow_data()?[..])?;
    require!(
        round.status == RoundStatus::Settled,
        SoluckyError::RoundNotSettled
    );
    Ok(())
}
