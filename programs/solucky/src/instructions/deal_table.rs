use anchor_lang::prelude::*;
use solana_sha256_hasher::hashv;

use crate::{
    baccarat::deal,
    constants::{SLOT_HASHES_ID, TABLE_ROYALTY_BPS, TABLE_SEED},
    error::SoluckyError,
    events::{TableDealt, TableStarted},
    state::{Outcome, Side, Table, TableStatus},
    utils::{credit_purse, find_slot_hash, prize_of, slot_hash_expired},
};

/// Anyone deals a table once its pinned slot has passed, and pays at once:
/// the winning side shares the pot less the house's fee and the creator's
/// royalty, or everyone gets the entry back on a tie. The seated players'
/// purses are the remaining accounts, in seat order. If nobody dealt while
/// the slot's hash was readable, this pins a new slot instead.
#[derive(Accounts)]
pub struct DealTable<'info> {
    #[account(
        mut,
        seeds = [TABLE_SEED, table.creator.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status == TableStatus::Joined @ SoluckyError::TableNotJoined
    )]
    pub table: Account<'info, Table>,
    /// CHECK: the table's creator's purse, paid the royalty; checked when it is.
    #[account(mut)]
    pub creator_purse: UncheckedAccount<'info>,
    /// CHECK: the SlotHashes sysvar, read by hand because it is too large to
    /// deserialize on-chain.
    #[account(address = SLOT_HASHES_ID)]
    pub slot_hashes: UncheckedAccount<'info>,
}

pub fn handle_deal_table<'info>(ctx: Context<'info, DealTable<'info>>) -> Result<()> {
    let clock = Clock::get()?;
    let table_key = ctx.accounts.table.key();
    let table = &mut ctx.accounts.table;
    require!(
        clock.slot > table.target_slot,
        SoluckyError::TargetSlotNotReached
    );

    let found = {
        let data = ctx.accounts.slot_hashes.try_borrow_data()?;
        match find_slot_hash(&data, table.target_slot) {
            Some(found) => Some(found),
            // Nobody dealt in time: a new slot, still unknown to everyone.
            None if slot_hash_expired(&data, table.target_slot) => None,
            None => return err!(SoluckyError::RandomnessUnavailable),
        }
    };
    let Some((slot, slot_hash)) = found else {
        table.pin(clock.slot)?;
        emit!(TableStarted {
            table: table_key,
            target_slot: table.target_slot,
        });
        return Ok(());
    };

    let purses = ctx.remaining_accounts;
    require!(
        purses.len() == table.seated().count(),
        SoluckyError::WrongSeats
    );

    let randomness = hashv(&[
        &slot_hash,
        &slot.to_le_bytes(),
        table_key.as_ref(),
        &table.round.to_le_bytes(),
    ])
    .to_bytes();
    let hand = deal(&randomness);
    // `open_table` checked that eight entries fit in a u64.
    let entry = table.entry;
    let pot = entry * purses.len() as u64;
    let winners = match hand.outcome {
        Outcome::Player => table.taken(Side::Player),
        Outcome::Banker => table.taken(Side::Banker),
        _ => 0,
    } as u64;
    // A tie gives every entry back and takes nothing. Each side has a
    // player, so a hand that is won has winners.
    let (prize, royalty, fee) = prize_of(pot, table.fee_bps, TABLE_ROYALTY_BPS);
    let (payout, dust, royalty, fee) = match prize.checked_div(winners) {
        Some(each) => (each, prize % winners, royalty, fee),
        None => (entry, 0, 0, 0),
    };
    let won = |seat: usize| match hand.outcome {
        Outcome::Player => table.seats_of(Side::Player).contains(&seat),
        Outcome::Banker => table.seats_of(Side::Banker).contains(&seat),
        _ => true,
    };
    // The first winner takes what the split leaves over.
    let mut dust = dust;
    let taken = (0..table.seats.len()).filter(|seat| table.seats[*seat] != Pubkey::default());
    for (purse, seat) in purses.iter().zip(taken) {
        let paid = if won(seat) {
            payout + std::mem::take(&mut dust)
        } else {
            0
        };
        // Every seated purse is checked, paid or not.
        credit_purse(purse, &table.seats[seat], paid, 0)?;
    }
    if royalty > 0 {
        credit_purse(&ctx.accounts.creator_purse, &table.creator, royalty, 0)?;
    }

    table.draw_slot = slot;
    table.slot_hash = slot_hash;
    table.randomness = randomness;
    table.player_cards = hand.player;
    table.banker_cards = hand.banker;
    table.outcome = hand.outcome;
    table.pot = pot;
    table.payout = payout;
    table.fee += fee;
    table.status = TableStatus::Dealt;
    table.dealt_at = clock.unix_timestamp;
    let round = table.round;
    table.round = round.saturating_add(1);

    emit!(TableDealt {
        table: table_key,
        round,
        seats: table.seats,
        slot,
        slot_hash,
        randomness,
        player_cards: hand.player,
        banker_cards: hand.banker,
        outcome: hand.outcome,
        pot,
        payout,
        royalty,
        fee,
    });
    Ok(())
}
