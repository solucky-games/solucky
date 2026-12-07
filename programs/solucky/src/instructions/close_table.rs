use anchor_lang::prelude::*;

use crate::{
    constants::{CASHIER_SEED, PRUNE_DELAY_SECONDS, TABLE_SEED},
    error::SoluckyError,
    events::TableClosed,
    state::{Cashier, Table, TableStatus},
};

/// Anyone closes a table an hour after its last deal, whether it played all
/// its hands or nobody came back for the next: its rent goes back to the
/// cashier. Every hand was paid by its deal.
#[derive(Accounts)]
pub struct CloseTable<'info> {
    #[account(
        mut,
        close = cashier,
        seeds = [TABLE_SEED, table.creator.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status == TableStatus::Dealt @ SoluckyError::TableNotDealt
    )]
    pub table: Account<'info, Table>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
}

pub fn handle_close_table(ctx: Context<CloseTable>) -> Result<()> {
    let table = &ctx.accounts.table;
    require!(
        Clock::get()?.unix_timestamp >= table.dealt_at.saturating_add(PRUNE_DELAY_SECONDS),
        SoluckyError::TableCloseTooEarly
    );
    emit!(TableClosed {
        table: table.key(),
        fee: table.fee,
    });
    Ok(())
}
