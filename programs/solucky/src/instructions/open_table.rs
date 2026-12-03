use anchor_lang::{
    prelude::*,
    system_program::{transfer, Transfer},
};

use crate::{
    constants::{BACCARAT, CONFIG_SEED, GAME_SEED, NO_CARD, TABLE_MAX_SIDE, TABLE_SEED},
    error::SoluckyError,
    events::{TableJoined, TableOpened},
    state::{Config, Game, Outcome, Side, Table, TableStatus},
};

/// A creator opens a baccarat table with its terms: the entry, the seats of
/// each side and the hands it plays. With a `side` they take its first seat
/// and pay the entry; without, they only host. The creator pays the rent and
/// gets it back when the table closes.
#[derive(Accounts)]
#[instruction(nonce: u64)]
pub struct OpenTable<'info> {
    #[account(mut)]
    pub creator: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(seeds = [GAME_SEED, &[BACCARAT]], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(
        init,
        payer = creator,
        space = 8 + Table::INIT_SPACE,
        seeds = [TABLE_SEED, creator.key().as_ref(), &nonce.to_le_bytes()],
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

    let creator = ctx.accounts.creator.key();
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
        royalty: 0,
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
        transfer(
            CpiContext::new(
                System::id(),
                Transfer {
                    from: ctx.accounts.creator.to_account_info(),
                    to: ctx.accounts.table.to_account_info(),
                },
            ),
            entry,
        )?;
        emit!(TableJoined {
            table: ctx.accounts.table.key(),
            player: creator,
            side,
            seat: seat as u8,
        });
    }
    Ok(())
}
