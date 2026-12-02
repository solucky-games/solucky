use anchor_lang::prelude::*;
use solana_sha256_hasher::hashv;

use crate::{
    baccarat::{commission_for, deal},
    constants::{DRAW_DELAY_SLOTS, SLOT_HASHES_ID, TABLE_SEED},
    error::SoluckyError,
    events::{TableDealt, TableJoined},
    state::{Outcome, Side, Table, TableStatus},
    utils::{fee_for, find_slot_hash, slot_hash_expired},
};

/// Anyone deals a joined table once its pinned slot has passed, and pays the
/// players at once: the winner the pot less the fee (and, on a Banker win,
/// the commission), or each their stake on a tie. If nobody dealt while the
/// slot's hash was readable, this pins a new slot instead.
#[derive(Accounts)]
pub struct DealTable<'info> {
    #[account(
        mut,
        seeds = [TABLE_SEED, table.opener.as_ref(), &table.nonce.to_le_bytes()],
        bump = table.bump,
        constraint = table.status == TableStatus::Joined @ SoluckyError::TableNotJoined
    )]
    pub table: Account<'info, Table>,
    /// CHECK: the table's opener, paid if their side wins or on a tie.
    #[account(mut, address = table.opener)]
    pub opener: UncheckedAccount<'info>,
    /// CHECK: the table's joiner, paid if their side wins or on a tie.
    #[account(mut, address = table.joiner)]
    pub joiner: UncheckedAccount<'info>,
    /// CHECK: the SlotHashes sysvar, read by hand because it is too large to
    /// deserialize on-chain.
    #[account(address = SLOT_HASHES_ID)]
    pub slot_hashes: UncheckedAccount<'info>,
}

pub fn handle_deal_table(ctx: Context<DealTable>) -> Result<()> {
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
        table.target_slot = clock
            .slot
            .checked_add(DRAW_DELAY_SLOTS)
            .ok_or(SoluckyError::Overflow)?;
        emit!(TableJoined {
            table: table_key,
            joiner: table.joiner,
            target_slot: table.target_slot,
        });
        return Ok(());
    };

    let randomness = hashv(&[&slot_hash, &slot.to_le_bytes(), table_key.as_ref()]).to_bytes();
    let hand = deal(&randomness);
    // From the stakes, never the balance: anyone can send lamports to the table.
    // `open_table` checked that both stakes fit in a u64.
    let stake = table.stake;
    let pot = stake * 2;
    let (opener_gets, joiner_gets, payout, fee) = match hand.outcome {
        Outcome::Tie => (stake, stake, stake, 0),
        won => {
            let banker = won == Outcome::Banker;
            let fee = fee_for(pot, table.fee_bps) + if banker { commission_for(stake) } else { 0 };
            // The fee is at most 20% of the pot and the commission 2.5% of it.
            let payout = pot - fee;
            let opener_won = (table.opener_side == Side::Banker) == banker;
            if opener_won {
                (payout, 0, payout, fee)
            } else {
                (0, payout, payout, fee)
            }
        }
    };

    table.draw_slot = slot;
    table.slot_hash = slot_hash;
    table.randomness = randomness;
    table.player_cards = hand.player;
    table.banker_cards = hand.banker;
    table.outcome = hand.outcome;
    table.payout = payout;
    table.fee = fee;
    table.status = TableStatus::Dealt;
    table.dealt_at = clock.unix_timestamp;

    // Every credit is at least the minimum stake, above an empty wallet's rent.
    table.sub_lamports(opener_gets + joiner_gets)?;
    if opener_gets > 0 {
        ctx.accounts.opener.add_lamports(opener_gets)?;
    }
    if joiner_gets > 0 {
        ctx.accounts.joiner.add_lamports(joiner_gets)?;
    }

    emit!(TableDealt {
        table: table_key,
        slot,
        slot_hash,
        randomness,
        player_cards: hand.player,
        banker_cards: hand.banker,
        outcome: hand.outcome,
        payout,
        fee,
    });
    Ok(())
}
