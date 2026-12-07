use anchor_lang::prelude::*;

use crate::{
    constants::TABLE_SEED,
    error::SoluckyError,
    events::{TableLeft, TableStarted},
    state::{Purse, Side, Table, TableStatus},
};

/// A seated player takes their entry back to their purse before the hand
/// starts. Open during a pause too, so no entry waits on anyone else.
#[derive(Accounts)]
pub struct LeaveTable<'info> {
    /// The purse's owner or its browser key.
    pub signer: Signer<'info>,
    #[account(mut)]
    pub purse: Account<'info, Purse>,
    #[account(
        mut,
        seeds = [TABLE_SEED, table.creator.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status == TableStatus::Open @ SoluckyError::TableNotOpen
    )]
    pub table: Account<'info, Table>,
}

pub fn handle_leave_table(ctx: Context<LeaveTable>) -> Result<()> {
    let purse = &mut ctx.accounts.purse;
    purse.check_player(ctx.accounts.signer.key, Clock::get()?.unix_timestamp)?;
    let player = purse.owner;
    let table = &mut ctx.accounts.table;
    let seat = table
        .seats
        .iter()
        .position(|seat| *seat == player)
        .ok_or(SoluckyError::NotSeated)?;
    table.seats[seat] = Pubkey::default();
    purse.chips = purse
        .chips
        .checked_add(table.entry)
        .ok_or(SoluckyError::Overflow)?;
    emit!(TableLeft {
        table: ctx.accounts.table.key(),
        player,
    });
    Ok(())
}

/// The creator (or their browser key) starts a hand before the table is
/// full, once each side has a player: pins the slot that deals it.
#[derive(Accounts)]
pub struct StartTable<'info> {
    pub signer: Signer<'info>,
    /// The creator's purse: who may act for them.
    #[account(constraint = purse.owner == table.creator @ SoluckyError::Unauthorized)]
    pub purse: Account<'info, Purse>,
    #[account(
        mut,
        seeds = [TABLE_SEED, table.creator.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status == TableStatus::Open @ SoluckyError::TableNotOpen
    )]
    pub table: Account<'info, Table>,
}

pub fn handle_start_table(ctx: Context<StartTable>) -> Result<()> {
    ctx.accounts
        .purse
        .check_player(ctx.accounts.signer.key, Clock::get()?.unix_timestamp)?;
    let table = &mut ctx.accounts.table;
    require!(
        table.taken(Side::Player) > 0 && table.taken(Side::Banker) > 0,
        SoluckyError::TableNotReady
    );
    table.pin(Clock::get()?.slot)?;
    emit!(TableStarted {
        table: table.key(),
        target_slot: table.target_slot,
    });
    Ok(())
}
