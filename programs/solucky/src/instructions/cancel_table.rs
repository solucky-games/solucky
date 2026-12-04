use anchor_lang::prelude::*;

use crate::{
    constants::{CONFIG_SEED, TABLE_SEED},
    error::SoluckyError,
    events::TableCancelled,
    state::{Config, Table, TableStatus},
};

/// The creator ends a table between hands: whoever is seated gets the entry
/// back (their wallets are the remaining accounts, in seat order), the
/// house's take goes to the treasury, the rent and the rest to the creator.
/// Open during a pause too. Once a hand's slot is pinned, the hand is on.
#[derive(Accounts)]
pub struct CancelTable<'info> {
    #[account(mut)]
    pub creator: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        close = creator,
        has_one = creator,
        seeds = [TABLE_SEED, table.creator.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status != TableStatus::Joined @ SoluckyError::TableNotOpen
    )]
    pub table: Account<'info, Table>,
    /// CHECK: must be the treasury in the config.
    #[account(mut, address = config.treasury)]
    pub treasury: UncheckedAccount<'info>,
}

pub fn handle_cancel_table<'info>(ctx: Context<'info, CancelTable<'info>>) -> Result<()> {
    let table = &ctx.accounts.table;
    // After a deal the seats are that hand's players, already paid.
    if table.status == TableStatus::Open {
        let wallets = ctx.remaining_accounts;
        require!(
            wallets.len() == table.seated().count(),
            SoluckyError::WrongSeats
        );
        for (wallet, seat) in wallets.iter().zip(table.seated()) {
            require_keys_eq!(wallet.key(), *seat, SoluckyError::WrongSeats);
            table.sub_lamports(table.entry)?;
            wallet.add_lamports(table.entry)?;
        }
    }
    if table.fee > 0 {
        table.sub_lamports(table.fee)?;
        ctx.accounts.treasury.add_lamports(table.fee)?;
    }
    emit!(TableCancelled { table: table.key() });
    Ok(())
}
