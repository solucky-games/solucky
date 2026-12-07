use anchor_lang::prelude::*;

use crate::{
    constants::{CASHIER_SEED, TABLE_SEED},
    error::SoluckyError,
    events::TableCancelled,
    state::{Cashier, Purse, Table, TableStatus},
    utils::credit_purse,
};

/// The creator (or their browser key) ends a table between hands: whoever is
/// seated gets the entry back (their purses are the remaining accounts, in
/// seat order) and the rent goes back to the cashier. Open during a pause
/// too. Once a hand's slot is pinned, the hand is on.
#[derive(Accounts)]
pub struct CancelTable<'info> {
    pub signer: Signer<'info>,
    /// The creator's purse: who may act for them.
    #[account(constraint = purse.owner == table.creator @ SoluckyError::Unauthorized)]
    pub purse: Account<'info, Purse>,
    #[account(
        mut,
        close = cashier,
        seeds = [TABLE_SEED, table.creator.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status != TableStatus::Joined @ SoluckyError::TableNotOpen
    )]
    pub table: Account<'info, Table>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
}

pub fn handle_cancel_table<'info>(ctx: Context<'info, CancelTable<'info>>) -> Result<()> {
    ctx.accounts
        .purse
        .check_player(ctx.accounts.signer.key, Clock::get()?.unix_timestamp)?;
    let table = &ctx.accounts.table;
    // After a deal the seats are that hand's players, already paid.
    if table.status == TableStatus::Open {
        let purses = ctx.remaining_accounts;
        require!(
            purses.len() == table.seated().count(),
            SoluckyError::WrongSeats
        );
        for (purse, seat) in purses.iter().zip(table.seated()) {
            credit_purse(purse, seat, table.entry, 0)?;
        }
    }
    emit!(TableCancelled { table: table.key() });
    Ok(())
}
