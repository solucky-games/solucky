use anchor_lang::prelude::*;

use crate::{
    constants::{
        BACCARAT, CASHIER_SEED, CONFIG_SEED, GAME_SEED, NO_CARD, TABLE_MAX_SIDE, TABLE_SEED,
    },
    error::SoluckyError,
    events::{TableJoined, TableOpened},
    state::{Cashier, Config, Game, Outcome, Purse, Side, Table, TableStatus},
    utils::pay_from_cashier,
};

/// A creator opens a baccarat table with its terms: the entry, the seats of
/// each side and the hands it plays. With a `side` they take its first seat
/// and pay the entry from their purse; without, they only host. The signer
/// fronts the rent, which the cashier pays back and gets back when the table
/// closes.
#[derive(Accounts)]
#[instruction(nonce: u64)]
pub struct OpenTable<'info> {
    /// The purse's owner or its browser key.
    #[account(mut)]
    pub signer: Signer<'info>,
    /// The creator's chips.
    #[account(mut)]
    pub purse: Account<'info, Purse>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(seeds = [GAME_SEED, &[BACCARAT]], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(
        init,
        payer = signer,
        space = 8 + Table::INIT_SPACE,
        seeds = [TABLE_SEED, purse.owner.as_ref(), &nonce.to_le_bytes()],
        bump
    )]
    pub table: Account<'info, Table>,
    pub system_program: Program<'info, System>,
}

pub fn handle_open_table(
    ctx: Context<OpenTable>,
    nonce: u64,
    entry: u64,
    sides: [u8; 2],
    rounds: u16,
    side: Option<Side>,
) -> Result<()> {
    require!(!ctx.accounts.config.paused, SoluckyError::Paused);
    ctx.accounts
        .purse
        .check_player(ctx.accounts.signer.key, Clock::get()?.unix_timestamp)?;
    require!(
        entry >= ctx.accounts.game.ticket_price,
        SoluckyError::StakeTooLow
    );
    require!(
        sides
            .iter()
            .all(|seats| (1..=TABLE_MAX_SIDE).contains(seats)),
        SoluckyError::InvalidTerms
    );
    // The fullest pot must fit, so the deal can never fail on it.
    entry
        .checked_mul(u64::from(TABLE_MAX_SIDE) * 2)
        .ok_or(SoluckyError::Overflow)?;

    let creator = ctx.accounts.purse.owner;
    let fee_bps = ctx.accounts.game.fee_bps;
    let mut table = Table {
        status: TableStatus::Open,
        creator,
        entry,
        nonce,
        fee_bps,
        sides,
        seats: [Pubkey::default(); 8],
        rounds,
        round: 0,
        target_slot: 0,
        draw_slot: 0,
        slot_hash: [0; 32],
        randomness: [0; 32],
        player_cards: [NO_CARD; 3],
        banker_cards: [NO_CARD; 3],
        outcome: Outcome::Pending,
        pot: 0,
        payout: 0,
        fee: 0,
        dealt_at: 0,
        bump: ctx.bumps.table,
    };
    let seat = side.map(|side| table.seats_of(side).start);
    if let Some(seat) = seat {
        table.seats[seat] = creator;
    }
    ctx.accounts.table.set_inner(table);

    emit!(TableOpened {
        table: ctx.accounts.table.key(),
        creator,
        entry,
        sides,
        rounds,
        fee_bps,
    });
    if let (Some(side), Some(seat)) = (side, seat) {
        ctx.accounts.purse.spend(entry, false)?;
        emit!(TableJoined {
            table: ctx.accounts.table.key(),
            player: creator,
            side,
            seat: seat as u8,
        });
    }
    pay_from_cashier(
        &ctx.accounts.cashier.to_account_info(),
        &ctx.accounts.signer.to_account_info(),
        Rent::get()?.minimum_balance(8 + Table::INIT_SPACE),
    )
}
