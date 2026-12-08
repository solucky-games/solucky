use anchor_lang::prelude::*;

use crate::{
    constants::{BANK_RISK_BPS, BANK_SEED, CONFIG_SEED, GAME_SEED, ROULETTE},
    error::SoluckyError,
    events::{BankFunded, BankWithdrawn, PotFunded},
    state::{Bank, Config, Game, Purse},
    utils::share,
};

/// Anyone can add chips to a lottery game's carry: the roulette's jackpot,
/// or what joins the next draw of the daily or hourly lottery or Guess.
/// Bonus chips never fund a pot.
#[derive(Accounts)]
pub struct FundPot<'info> {
    pub funder: Signer<'info>,
    #[account(mut)]
    pub purse: Account<'info, Purse>,
    #[account(mut, seeds = [GAME_SEED, &game.kind.to_le_bytes()], bump = game.bump)]
    pub game: Account<'info, Game>,
}

pub fn handle_fund_pot(ctx: Context<FundPot>, amount: u64) -> Result<()> {
    require!(
        ctx.accounts.game.kind <= ROULETTE,
        SoluckyError::InvalidGame
    );
    let purse = &mut ctx.accounts.purse;
    purse.check_player(ctx.accounts.funder.key, Clock::get()?.unix_timestamp)?;
    purse.spend(amount, false)?;
    let game = &mut ctx.accounts.game;
    game.carry = game
        .carry
        .checked_add(amount)
        .ok_or(SoluckyError::Overflow)?;

    emit!(PotFunded {
        kind: game.kind,
        funder: purse.owner,
        amount,
        carry: game.carry,
    });
    Ok(())
}

/// Anyone can add chips to the roulette's bank, which pays its bets; the
/// first funder opens it. Bonus chips never reach it.
#[derive(Accounts)]
pub struct FundBank<'info> {
    #[account(mut)]
    pub funder: Signer<'info>,
    #[account(mut)]
    pub purse: Account<'info, Purse>,
    #[account(
        init_if_needed,
        payer = funder,
        space = 8 + Bank::INIT_SPACE,
        seeds = [BANK_SEED],
        bump
    )]
    pub bank: Account<'info, Bank>,
    pub system_program: Program<'info, System>,
}

pub fn handle_fund_bank(ctx: Context<FundBank>, amount: u64) -> Result<()> {
    let purse = &mut ctx.accounts.purse;
    purse.check_player(ctx.accounts.funder.key, Clock::get()?.unix_timestamp)?;
    purse.spend(amount, false)?;
    let bank = &mut ctx.accounts.bank;
    bank.bump = ctx.bumps.bank;
    bank.chips = bank
        .chips
        .checked_add(amount)
        .ok_or(SoluckyError::Overflow)?;

    emit!(BankFunded {
        funder: purse.owner,
        amount,
        chips: bank.chips,
    });
    Ok(())
}

/// The authority takes the house's winnings out of the roulette's bank, as
/// chips in its own purse (which the cashier buys back like any chips). The
/// bank always keeps what it needs for the bets it holds: what it holds stays
/// within `BANK_RISK_BPS` of its chips.
#[derive(Accounts)]
pub struct WithdrawBank<'info> {
    pub authority: Signer<'info>,
    #[account(
        seeds = [CONFIG_SEED],
        bump = config.bump,
        has_one = authority @ SoluckyError::Unauthorized
    )]
    pub config: Account<'info, Config>,
    #[account(mut, seeds = [BANK_SEED], bump = bank.bump)]
    pub bank: Account<'info, Bank>,
    /// The authority's own purse.
    #[account(mut, constraint = purse.owner == authority.key() @ SoluckyError::WrongPurse)]
    pub purse: Account<'info, Purse>,
}

pub fn handle_withdraw_bank(ctx: Context<WithdrawBank>, amount: u64) -> Result<()> {
    let bank = &mut ctx.accounts.bank;
    let left = bank
        .chips
        .checked_sub(amount)
        .ok_or(SoluckyError::BankHeld)?;
    require!(
        bank.held <= share(left, BANK_RISK_BPS),
        SoluckyError::BankHeld
    );
    bank.chips = left;
    let purse = &mut ctx.accounts.purse;
    purse.chips = purse
        .chips
        .checked_add(amount)
        .ok_or(SoluckyError::Overflow)?;
    emit!(BankWithdrawn {
        authority: purse.owner,
        amount,
        chips: bank.chips,
    });
    Ok(())
}
