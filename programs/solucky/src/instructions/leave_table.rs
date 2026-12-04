use anchor_lang::prelude::*;

use crate::{
    constants::TABLE_SEED,
    error::SoluckyError,
    events::{TableLeft, TableStarted},
    state::{Side, Table, TableStatus},
};

/// A seated player takes their entry back before the hand starts. Open
/// during a pause too, so no entry waits on anyone else.
#[derive(Accounts)]
pub struct LeaveTable<'info> {
    #[account(mut)]
    pub player: Signer<'info>,
    #[account(
        mut,
        seeds = [TABLE_SEED, table.creator.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status == TableStatus::Open @ SoluckyError::TableNotOpen
    )]
    pub table: Account<'info, Table>,
}

pub fn handle_leave_table(ctx: Context<LeaveTable>) -> Result<()> {
    let player = ctx.accounts.player.key();
    let table = &mut ctx.accounts.table;
    let seat = table
        .seats
        .iter()
        .position(|seat| *seat == player)
        .ok_or(SoluckyError::NotSeated)?;
    table.seats[seat] = Pubkey::default();
    let entry = table.entry;
    table.sub_lamports(entry)?;
    ctx.accounts.player.add_lamports(entry)?;
    emit!(TableLeft {
        table: ctx.accounts.table.key(),
        player,
    });
    Ok(())
}

/// The creator starts a hand before the table is full, once each side has a
/// player: pins the slot that deals it.
#[derive(Accounts)]
pub struct StartTable<'info> {
    pub creator: Signer<'info>,
    #[account(
        mut,
        has_one = creator,
        seeds = [TABLE_SEED, table.creator.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status == TableStatus::Open @ SoluckyError::TableNotOpen
    )]
    pub table: Account<'info, Table>,
}

pub fn handle_start_table(ctx: Context<StartTable>) -> Result<()> {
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
