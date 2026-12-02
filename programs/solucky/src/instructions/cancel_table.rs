use anchor_lang::prelude::*;

use crate::{
    constants::TABLE_SEED,
    error::SoluckyError,
    events::TableCancelled,
    state::{Table, TableStatus},
};

/// The opener takes back a table nobody joined: its stake and rent. Open
/// during a pause too. Once someone joins, the hand is on.
#[derive(Accounts)]
pub struct CancelTable<'info> {
    #[account(mut)]
    pub opener: Signer<'info>,
    #[account(
        mut,
        close = opener,
        has_one = opener,
        seeds = [TABLE_SEED, table.opener.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status == TableStatus::Open @ SoluckyError::TableNotOpen
    )]
    pub table: Account<'info, Table>,
}

pub fn handle_cancel_table(ctx: Context<CancelTable>) -> Result<()> {
    emit!(TableCancelled {
        table: ctx.accounts.table.key(),
    });
    Ok(())
}
