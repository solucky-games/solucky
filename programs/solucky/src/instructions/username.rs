use anchor_lang::prelude::*;

use crate::{
    constants::{MAX_USERNAME_LEN, MIN_USERNAME_LEN, USERNAME_SEED},
    error::SoluckyError,
    state::Username,
};

/// Mints a username to its owner. Names are lowercase on-chain and the name
/// is the address's seed, so `init` fails when anyone already holds it.
#[derive(Accounts)]
#[instruction(name: String)]
pub struct ClaimUsername<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(
        init,
        payer = owner,
        space = 8 + Username::INIT_SPACE,
        seeds = [USERNAME_SEED, name.as_bytes()],
        bump
    )]
    pub username: Account<'info, Username>,
    pub system_program: Program<'info, System>,
}

/// Frees a username: only its owner can, and the rent goes back to them.
#[derive(Accounts)]
pub struct ReleaseUsername<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(mut, close = owner, has_one = owner @ SoluckyError::Unauthorized)]
    pub username: Account<'info, Username>,
}

/// 3 to 15 lowercase ASCII letters, digits or underscores.
pub fn is_valid_username(name: &str) -> bool {
    (usize::from(MIN_USERNAME_LEN)..=usize::from(MAX_USERNAME_LEN)).contains(&name.len())
        && name
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'_')
}

pub fn handle_claim_username(ctx: Context<ClaimUsername>, name: String) -> Result<()> {
    require!(is_valid_username(&name), SoluckyError::InvalidUsername);
    ctx.accounts.username.set_inner(Username {
        owner: ctx.accounts.owner.key(),
        name,
        bump: ctx.bumps.username,
    });
    Ok(())
}

pub fn handle_release_username(_ctx: Context<ReleaseUsername>) -> Result<()> {
    Ok(())
}
