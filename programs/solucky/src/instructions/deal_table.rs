use anchor_lang::prelude::*;
use solana_sha256_hasher::hashv;

use crate::{
    baccarat::deal,
    constants::{SLOT_HASHES_ID, TABLE_ROYALTY_BPS, TABLE_SEED},
    error::SoluckyError,
    events::{TableDealt, TableStarted},
    state::{Outcome, Side, Table, TableStatus},
    utils::{find_slot_hash, prize_of, slot_hash_expired},
};

/// Anyone deals a table once its pinned slot has passed, and pays at once:
/// the winning side shares the pot less the house's fee and the creator's
/// royalty, or everyone gets the entry back on a tie. The seated wallets are
/// the remaining accounts, in seat order. If nobody dealt while the slot's
/// hash was readable, this pins a new slot instead.
#[derive(Accounts)]
pub struct DealTable<'info> {
    #[account(
        mut,
        seeds = [TABLE_SEED, table.creator.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status == TableStatus::Joined @ SoluckyError::TableNotJoined
    )]
    pub table: Account<'info, Table>,
    /// CHECK: the table's creator, paid the royalty.
    #[account(mut, address = table.creator)]
    pub creator: UncheckedAccount<'info>,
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

    let wallets = ctx.remaining_accounts;
    require!(
        wallets.len() == table.seated().count(),
        SoluckyError::WrongSeats
    );
    for (wallet, seat) in wallets.iter().zip(table.seated()) {
        require_keys_eq!(wallet.key(), *seat, SoluckyError::WrongSeats);
    }

    let randomness = hashv(&[
        &slot_hash,
        &slot.to_le_bytes(),
        table_key.as_ref(),
        &table.round.to_le_bytes(),
    ])
    .to_bytes();
    let hand = deal(&randomness);
    // From the entries, never the balance: anyone can send lamports to the
    // table. `open_table` checked that eight entries fit in a u64.
    let entry = table.entry;
    let pot = entry * wallets.len() as u64;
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
    // Every credit is at least 70% of the minimum entry, above an empty
    // wallet's rent. The first winner takes what the split leaves over.
    let mut dust = dust;
    let mut paid = 0;
    let taken = (0..table.seats.len()).filter(|seat| table.seats[*seat] != Pubkey::default());
    for (wallet, seat) in wallets.iter().zip(taken) {
        if won(seat) {
            wallet.add_lamports(payout + dust)?;
            paid += payout + dust;
            dust = 0;
        }
    }
    // A royalty too small to open an empty wallet waits for the close, which
    // sends the creator everything left but the fee.
    let creator = &ctx.accounts.creator;
    if royalty > 0 && creator.lamports() + royalty >= Rent::get()?.minimum_balance(0) {
        creator.add_lamports(royalty)?;
        paid += royalty;
    } else {
        table.royalty += royalty;
    }
    table.sub_lamports(paid)?;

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
