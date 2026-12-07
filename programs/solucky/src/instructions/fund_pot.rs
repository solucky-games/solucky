use anchor_lang::prelude::*;

use crate::{
    constants::{GAME_SEED, ROULETTE},
    error::SoluckyError,
    events::PotFunded,
    state::{Game, Purse},
};

/// Anyone can add chips to a lottery game's carry: the roulette's weekly
/// pot, or what joins the next draw of the daily or hourly lottery or Guess.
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
