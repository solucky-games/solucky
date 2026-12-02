use anchor_lang::{
    prelude::*,
    system_program::{transfer, Transfer},
};

use crate::{
    constants::{BACCARAT, CONFIG_SEED, GAME_SEED, NO_CARD, TABLE_SEED},
    error::SoluckyError,
    events::TableOpened,
    state::{Config, Game, Outcome, Side, Table, TableStatus},
};

/// A player opens a baccarat table with a stake on one side; it waits in the
/// lobby for a second player. The opener pays its rent and gets it back when
/// the table closes.
#[derive(Accounts)]
#[instruction(nonce: u64)]
pub struct OpenTable<'info> {
    #[account(mut)]
    pub opener: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(seeds = [GAME_SEED, &[BACCARAT]], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(
        init,
        payer = opener,
        space = 8 + Table::INIT_SPACE,
        seeds = [TABLE_SEED, opener.key().as_ref(), &nonce.to_le_bytes()],
        bump
    )]
    pub table: Account<'info, Table>,
    pub system_program: Program<'info, System>,
}

pub fn handle_open_table(
    ctx: Context<OpenTable>,
    nonce: u64,
    stake: u64,
    side: Side,
) -> Result<()> {
    require!(!ctx.accounts.config.paused, SoluckyError::Paused);
    require!(
        stake >= ctx.accounts.game.ticket_price,
        SoluckyError::StakeTooLow
    );
    // The pot is both stakes: it must fit, so the deal can never fail on it.
    stake.checked_mul(2).ok_or(SoluckyError::Overflow)?;

    let clock = Clock::get()?;
    let opener = ctx.accounts.opener.key();
    let fee_bps = ctx.accounts.game.fee_bps;
    ctx.accounts.table.set_inner(Table {
        opener,
        joiner: Pubkey::default(),
        status: TableStatus::Open,
        opener_side: side,
        stake,
        nonce,
        fee_bps,
        opened_at: clock.unix_timestamp,
        target_slot: 0,
        draw_slot: 0,
        slot_hash: [0; 32],
        randomness: [0; 32],
        player_cards: [NO_CARD; 3],
        banker_cards: [NO_CARD; 3],
        outcome: Outcome::Pending,
        payout: 0,
        fee: 0,
        dealt_at: 0,
        bump: ctx.bumps.table,
    });

    transfer(
        CpiContext::new(
            System::id(),
            Transfer {
                from: ctx.accounts.opener.to_account_info(),
                to: ctx.accounts.table.to_account_info(),
            },
        ),
        stake,
    )?;

    emit!(TableOpened {
        table: ctx.accounts.table.key(),
        opener,
        side,
        stake,
        fee_bps,
    });
    Ok(())
}
