use anchor_lang::prelude::*;

use crate::{
    constants::{CONFIG_SEED, TABLE_SEED},
    error::SoluckyError,
    events::{TableJoined, TableStarted},
    state::{Config, Purse, Side, Table, TableStatus},
};

/// A player pays the entry for a free seat on a side, from their purse.
/// `entry` and `fee_bps` are what the player saw: a table cancelled and
/// opened again at the same address with other terms is refused. The last
/// seat pins the slot that deals the hand. On a dealt table with hands left,
/// the first to join opens the next hand.
#[derive(Accounts)]
pub struct JoinTable<'info> {
    /// The purse's owner or its browser key.
    pub signer: Signer<'info>,
    #[account(mut)]
    pub purse: Account<'info, Purse>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        seeds = [TABLE_SEED, table.creator.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
    )]
    pub table: Account<'info, Table>,
}

pub fn handle_join_table(
    ctx: Context<JoinTable>,
    side: Side,
    entry: u64,
    fee_bps: u16,
) -> Result<()> {
    require!(!ctx.accounts.config.paused, SoluckyError::Paused);
    let clock = Clock::get()?;
    let purse = &mut ctx.accounts.purse;
    purse.check_player(ctx.accounts.signer.key, clock.unix_timestamp)?;
    let player = purse.owner;
    let table = &mut ctx.accounts.table;
    require!(
        entry == table.entry && fee_bps == table.fee_bps,
        SoluckyError::TableChanged
    );
    match table.status {
        TableStatus::Open => {}
        TableStatus::Dealt if table.has_rounds_left() => {
            table.seats = [Pubkey::default(); 8];
            table.status = TableStatus::Open;
        }
        _ => return err!(SoluckyError::TableNotOpen),
    }
    require!(!table.seats.contains(&player), SoluckyError::AlreadySeated);
    let seat = table
        .seats_of(side)
        .find(|seat| table.seats[*seat] == Pubkey::default())
        .ok_or(SoluckyError::TableFull)?;
    table.seats[seat] = player;
    emit!(TableJoined {
        table: table.key(),
        player,
        side,
        seat: seat as u8,
    });
    if table.seated().count() == usize::from(table.sides[0] + table.sides[1]) {
        table.pin(clock.slot)?;
        emit!(TableStarted {
            table: table.key(),
            target_slot: table.target_slot,
        });
    }
    purse.spend(entry, false)?;
    Ok(())
}
