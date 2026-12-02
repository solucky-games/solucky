use anchor_lang::prelude::*;

use crate::{
    constants::{CONFIG_SEED, PRUNE_DELAY_SECONDS, TABLE_SEED},
    error::SoluckyError,
    events::TableClosed,
    state::{Config, Table, TableStatus},
};

/// Anyone closes a dealt table an hour after its deal: the house's take goes
/// to the treasury in the config, the rent back to the opener. The players
/// were paid by the deal, so a treasury that cannot be paid only holds up
/// the rent.
// ponytail: an opener who makes their own address uncreditable blocks only this close (one fee).
#[derive(Accounts)]
pub struct CloseTable<'info> {
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        close = opener,
        seeds = [TABLE_SEED, table.opener.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status == TableStatus::Dealt @ SoluckyError::TableNotDealt
    )]
    pub table: Account<'info, Table>,
    /// CHECK: the table's opener, who paid its rent.
    #[account(mut, address = table.opener)]
    pub opener: UncheckedAccount<'info>,
    /// CHECK: must be the treasury in the config.
    #[account(mut, address = config.treasury)]
    pub treasury: UncheckedAccount<'info>,
}

pub fn handle_close_table(ctx: Context<CloseTable>) -> Result<()> {
    let table = &ctx.accounts.table;
    require!(
        Clock::get()?.unix_timestamp >= table.dealt_at.saturating_add(PRUNE_DELAY_SECONDS),
        SoluckyError::TableCloseTooEarly
    );
    let fee = table.fee;
    if fee > 0 {
        ctx.accounts.table.sub_lamports(fee)?;
        ctx.accounts.treasury.add_lamports(fee)?;
    }
    emit!(TableClosed {
        table: ctx.accounts.table.key(),
        treasury: ctx.accounts.treasury.key(),
        fee,
    });
    Ok(())
}
