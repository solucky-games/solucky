use anchor_lang::{
    prelude::*,
    system_program::{transfer, Transfer},
};

use crate::{
    constants::{GAME_SEED, ROULETTE},
    error::SoluckyError,
    events::PotFunded,
    state::Game,
};

/// Anyone can add lamports to a lottery game's carry: the roulette's weekly
/// pot, or what joins the next draw of the daily or hourly lottery or Guess.
/// A plain transfer to the game would not count: the carry is the field, not
/// the balance.
#[derive(Accounts)]
pub struct FundPot<'info> {
    #[account(mut)]
    pub funder: Signer<'info>,
    #[account(mut, seeds = [GAME_SEED, &game.kind.to_le_bytes()], bump = game.bump)]
    pub game: Account<'info, Game>,
    pub system_program: Program<'info, System>,
}

pub fn handle_fund_pot(ctx: Context<FundPot>, amount: u64) -> Result<()> {
    require!(ctx.accounts.game.kind <= ROULETTE, SoluckyError::InvalidGame);

    transfer(
        CpiContext::new(
            System::id(),
            Transfer {
                from: ctx.accounts.funder.to_account_info(),
                to: ctx.accounts.game.to_account_info(),
            },
        ),
        amount,
    )?;
    let game = &mut ctx.accounts.game;
    game.carry = game.carry.checked_add(amount).ok_or(SoluckyError::Overflow)?;

    emit!(PotFunded {
        kind: game.kind,
        funder: ctx.accounts.funder.key(),
        amount,
        carry: game.carry,
    });
    Ok(())
}
