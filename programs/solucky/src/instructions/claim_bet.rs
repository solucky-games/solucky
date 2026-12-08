use anchor_lang::prelude::*;

use crate::{
    constants::{BANK_SEED, BET_SEED, CASHIER_SEED, ROUND_SEED},
    error::SoluckyError,
    events::PrizeClaimed,
    state::{Bank, Bet, Cashier, Round, RoundStatus},
    utils::{bonus_part, credit_purse, pro_rata, Board},
};

/// Pays a winning bet of a drawn roulette round: what it wins on the drawn
/// number, from the bank, and its share of a jackpot the spin hit. Anyone
/// can send it; the prize can only go to the bet's owner's purse, and the
/// bet's rent goes back to the cashier. The round is settled once every
/// winning bet was paid.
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
    #[account(mut, seeds = [BANK_SEED], bump = bank.bump)]
    pub bank: Account<'info, Bank>,
}

pub fn handle_claim_bet(ctx: Context<ClaimBet>) -> Result<()> {
    let round_info = ctx.accounts.round.to_account_info();
    let round = &mut ctx.accounts.round;
    let bet = &ctx.accounts.bet;
    require!(
        round.status == RoundStatus::Drawn,
        SoluckyError::RoundNotDrawn
    );
    let win = bet.wins[round.winning_number as usize];
    require!(win > 0, SoluckyError::NotWinningBet);
    let (jackpot, jackpot_bonus) = {
        let mut data = round_info.try_borrow_mut_data()?;
        let mut board = Board(&mut data[8 + Round::INIT_SPACE..]);
        let (paid, owed) = (board.paid(), board.owed(round.winning_number as usize));
        // The jackpot's share by what the bet wins, counted from what was
        // paid before it, so the last bet paid takes what rounding leaves.
        let (total, total_bonus) = board.jackpot();
        let share = pro_rata(total, paid + win, owed) - pro_rata(total, paid, owed);
        board.set_paid(paid + win);
        if paid + win == owed {
            round.status = RoundStatus::Settled;
        }
        (share, bonus_part(share, total, total_bonus))
    };

    // The win pays in the stake's own mix: its bonus part never sells, so it
    // never leaves the bank, which pays the chips.
    let win_bonus =
        (u128::from(win) * u128::from(bet.bonus)).div_ceil(u128::from(bet.staked)) as u64;
    let bank = &mut ctx.accounts.bank;
    bank.chips = bank
        .chips
        .checked_sub(win - win_bonus)
        .ok_or(SoluckyError::BankLimit)?;
    bank.held = bank.held.checked_sub(win).ok_or(SoluckyError::Overflow)?;
    round.winner = bet.owner;
    round.winner_country = bet.country;
    credit_purse(
        &ctx.accounts.purse,
        &bet.owner,
        win - win_bonus + jackpot - jackpot_bonus,
        win_bonus + jackpot_bonus,
    )?;

    emit!(PrizeClaimed {
        kind: round.kind,
        period: round.period,
        winner: bet.owner,
        number: round.winning_number,
        payout: win + jackpot,
        fee: round.fee,
    });
    Ok(())
}
