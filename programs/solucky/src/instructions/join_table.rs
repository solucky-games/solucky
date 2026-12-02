use anchor_lang::{
    prelude::*,
    system_program::{transfer, Transfer},
};

use crate::{
    constants::{CONFIG_SEED, DRAW_DELAY_SLOTS, TABLE_SEED},
    error::SoluckyError,
    events::TableJoined,
    state::{Config, Side, Table, TableStatus},
};

/// A second player takes the other side of an open table with the same
/// stake, and pins the slot whose hash, unknown to everyone now, will deal
/// the hand. `stake` and `side` are what the joiner saw: a table cancelled
/// and opened again at the same address with other terms is refused.
#[derive(Accounts)]
pub struct JoinTable<'info> {
    #[account(mut)]
    pub joiner: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        seeds = [TABLE_SEED, table.opener.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status == TableStatus::Open @ SoluckyError::TableNotOpen
    )]
    pub table: Account<'info, Table>,
    pub system_program: Program<'info, System>,
}

pub fn handle_join_table(ctx: Context<JoinTable>, stake: u64, side: Side) -> Result<()> {
    require!(!ctx.accounts.config.paused, SoluckyError::Paused);
    let joiner = ctx.accounts.joiner.key();
    let table = &ctx.accounts.table;
    require!(joiner != table.opener, SoluckyError::OwnTable);
    require!(
        stake == table.stake && side != table.opener_side,
        SoluckyError::TableChanged
    );

    transfer(
        CpiContext::new(
            System::id(),
            Transfer {
                from: ctx.accounts.joiner.to_account_info(),
                to: ctx.accounts.table.to_account_info(),
            },
        ),
        stake,
    )?;

    let table = &mut ctx.accounts.table;
    table.joiner = joiner;
    table.status = TableStatus::Joined;
    table.target_slot = Clock::get()?
        .slot
        .checked_add(DRAW_DELAY_SLOTS)
        .ok_or(SoluckyError::Overflow)?;

    emit!(TableJoined {
        table: table.key(),
        joiner,
        target_slot: table.target_slot,
    });
    Ok(())
}
