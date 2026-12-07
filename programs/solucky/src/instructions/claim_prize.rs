use anchor_lang::prelude::*;

use crate::{
    constants::{ROUND_SEED, TICKET_SEED},
    error::SoluckyError,
    events::PrizeClaimed,
    state::{Round, RoundStatus, Ticket},
    utils::credit_purse,
};

/// Pays a drawn round's winner the payout set by the draw, in the pot's mix
/// of chips and bonus. Anyone can send it, and the prize can only go to the
/// winning ticket's owner's purse.
#[derive(Accounts)]
pub struct ClaimPrize<'info> {
    #[account(
        mut,
        seeds = [ROUND_SEED, &round.kind.to_le_bytes(), &round.period.to_le_bytes()],
        bump = round.bump
    )]
    pub round: Account<'info, Round>,
    #[account(
        seeds = [TICKET_SEED, round.key().as_ref(), &ticket.number.to_le_bytes()],
        bump = ticket.bump,
        has_one = round
    )]
    pub ticket: Account<'info, Ticket>,
    /// CHECK: the winning ticket's owner's purse, checked when it is paid.
    #[account(mut)]
    pub purse: UncheckedAccount<'info>,
}

pub fn handle_claim_prize(ctx: Context<ClaimPrize>) -> Result<()> {
    let round = &ctx.accounts.round;
    let ticket = &ctx.accounts.ticket;
    require!(
        round.status == RoundStatus::Drawn,
        SoluckyError::RoundNotDrawn
    );
    let wins = if round.is_lottery() {
        ticket.number == round.winning_number
    } else {
        ticket.index == round.winning_index
    };
    require!(wins, SoluckyError::NotWinningTicket);

    let payout = round.payout;
    let fee = round.fee;
    credit_purse(
        &ctx.accounts.purse,
        &ticket.owner,
        payout - round.payout_bonus,
        round.payout_bonus,
    )?;

    let ticket = &ctx.accounts.ticket;
    let round = &mut ctx.accounts.round;
    round.status = RoundStatus::Settled;
    round.winner = ticket.owner;
    round.winning_number = ticket.number;
    round.winning_index = ticket.index;
    round.winner_country = ticket.country;

    emit!(PrizeClaimed {
        kind: round.kind,
        period: round.period,
        winner: ticket.owner,
        number: ticket.number,
        payout,
        fee,
    });
    Ok(())
}
