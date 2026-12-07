use anchor_lang::prelude::*;

use crate::{
    constants::{BET_SEED, CASHIER_SEED, ROUND_SEED},
    error::SoluckyError,
    events::PrizeClaimed,
    state::{Bet, Cashier, Round, RoundStatus},
    utils::{credit_purse, Board},
};

/// Pays a drawn roulette round's winner: a bet with the highest stake on the
/// winning number. Anyone can send it; the prize, in the pot's mix of chips
/// and bonus, can only go to the bet's owner's purse, and the bet's rent goes
/// back to the cashier. The round is settled once every winner was paid.
#[derive(Accounts)]
pub struct ClaimBet<'info> {
    #[account(
        mut,
        seeds = [ROUND_SEED, &round.kind.to_le_bytes(), &round.period.to_le_bytes()],
        bump = round.bump
    )]
    pub round: Account<'info, Round>,
    #[account(
        mut,
        close = cashier,
        seeds = [BET_SEED, round.key().as_ref(), bet.owner.as_ref()],
        bump = bet.bump,
        has_one = round
    )]
    pub bet: Box<Account<'info, Bet>>,
    /// CHECK: the bet's owner's purse, checked when it is paid.
    #[account(mut)]
    pub purse: UncheckedAccount<'info>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
}

pub fn handle_claim_bet(ctx: Context<ClaimBet>) -> Result<()> {
    let round_info = ctx.accounts.round.to_account_info();
    let round = &mut ctx.accounts.round;
    let bet = &ctx.accounts.bet;
    require!(
        round.status == RoundStatus::Drawn,
        SoluckyError::RoundNotDrawn
    );
    let number = round.winning_number as usize;
    {
        let mut data = round_info.try_borrow_mut_data()?;
        let mut board = Board(&mut data[8 + Round::INIT_SPACE..]);
        // The winning number always has a stake, so no stake never matches.
        require!(
            bet.stakes[number] == board.top(number),
            SoluckyError::NotWinningBet
        );
        let claimed = board.claimed() + 1;
        board.set_claimed(claimed);
        if claimed == board.winners() {
            round.status = RoundStatus::Settled;
        }
    }
    let payout = round.payout;
    round.winner = bet.owner;
    round.winner_country = bet.country;
    credit_purse(
        &ctx.accounts.purse,
        &bet.owner,
        payout - round.payout_bonus,
        round.payout_bonus,
    )?;

    emit!(PrizeClaimed {
        kind: round.kind,
        period: round.period,
        winner: bet.owner,
        number: round.winning_number,
        payout,
        fee: round.fee,
    });
    Ok(())
}
