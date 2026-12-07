use anchor_lang::prelude::*;

use crate::{
    constants::{
        BLACKJACK, BLACKJACK_CREATOR_BPS, BLACKJACK_MAX_SIDE, BLACKJACK_SEED, BLACKJACK_TARGETS,
        CASHIER_SEED, CONFIG_SEED, DEALER_SEED, GAME_SEED, PRUNE_DELAY_SECONDS,
    },
    error::SoluckyError,
    events::{
        BlackjackJoined, BlackjackLeft, BlackjackOpened, BlackjackRefunded, BlackjackSettled,
        BlackjackStarted,
    },
    state::{BlackjackStatus, BlackjackTable, Cashier, Config, Dealer, Game, Purse},
    utils::{credit_purse, pay_from_cashier, prize_of},
};

/// Anyone opens a blackjack table: two sides of 1 to 3 seats, the entry every
/// seat pays, and the hands a side must win. The signer fronts its rent,
/// which the cashier pays back and gets back when the table closes.
#[derive(Accounts)]
#[instruction(nonce: u64)]
pub struct OpenBlackjackTable<'info> {
    /// The purse's owner or its browser key.
    #[account(mut)]
    pub signer: Signer<'info>,
    /// The creator's purse: who the table is.
    pub purse: Account<'info, Purse>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(seeds = [GAME_SEED, &[BLACKJACK]], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(
        init,
        payer = signer,
        space = 8 + BlackjackTable::INIT_SPACE,
        seeds = [BLACKJACK_SEED, purse.owner.as_ref(), &nonce.to_le_bytes()],
        bump
    )]
    pub blackjack_table: Account<'info, BlackjackTable>,
    pub system_program: Program<'info, System>,
}

pub fn handle_open_blackjack_table(
    ctx: Context<OpenBlackjackTable>,
    nonce: u64,
    entry: u64,
    sides: [u8; 2],
    target: u8,
) -> Result<()> {
    require!(!ctx.accounts.config.paused, SoluckyError::Paused);
    let now = Clock::get()?.unix_timestamp;
    ctx.accounts
        .purse
        .check_player(ctx.accounts.signer.key, now)?;
    let game = &ctx.accounts.game;
    require!(
        entry >= game.ticket_price
            && sides
                .iter()
                .all(|side| (1..=BLACKJACK_MAX_SIDE).contains(side))
            && BLACKJACK_TARGETS.contains(&target),
        SoluckyError::InvalidTerms
    );

    let creator = ctx.accounts.purse.owner;
    let fee_bps = game.fee_bps;
    ctx.accounts.blackjack_table.set_inner(BlackjackTable {
        status: BlackjackStatus::Open,
        creator,
        nonce,
        entry,
        sides,
        target,
        fee_bps,
        seated: 0,
        seats: [Pubkey::default(); 6],
        pot: 0,
        opened_at: now,
        started_at: 0,
        winner: 0,
        payout: 0,
        royalty: 0,
        fee: 0,
        settled_at: 0,
        bump: ctx.bumps.blackjack_table,
    });
    emit!(BlackjackOpened {
        table: ctx.accounts.blackjack_table.key(),
        creator,
        entry,
        sides,
        target,
        fee_bps,
    });
    pay_from_cashier(
        &ctx.accounts.cashier.to_account_info(),
        &ctx.accounts.signer.to_account_info(),
        Rent::get()?.minimum_balance(8 + BlackjackTable::INIT_SPACE),
    )
}

/// A player takes a free seat and pays the entry from their purse. `entry`
/// is what the player saw: a table closed and opened again at the same
/// address with another entry is refused.
#[derive(Accounts)]
pub struct JoinBlackjackTable<'info> {
    /// The purse's owner or its browser key.
    pub player: Signer<'info>,
    #[account(mut)]
    pub purse: Account<'info, Purse>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        seeds = [BLACKJACK_SEED, blackjack_table.creator.as_ref(), &blackjack_table.nonce.to_le_bytes()],
        bump = blackjack_table.bump,
        constraint = blackjack_table.status == BlackjackStatus::Open @ SoluckyError::PokerNotOpen
    )]
    pub blackjack_table: Account<'info, BlackjackTable>,
}

pub fn handle_join_blackjack_table(
    ctx: Context<JoinBlackjackTable>,
    seat: u8,
    entry: u64,
) -> Result<()> {
    require!(!ctx.accounts.config.paused, SoluckyError::Paused);
    let purse = &mut ctx.accounts.purse;
    purse.check_player(ctx.accounts.player.key, Clock::get()?.unix_timestamp)?;
    let player = purse.owner;
    let table = &mut ctx.accounts.blackjack_table;
    require!(entry == table.entry, SoluckyError::PokerChanged);
    let at = usize::from(seat);
    require!(
        at < table.seat_count() && table.seats[at] == Pubkey::default(),
        SoluckyError::SeatTaken
    );
    require!(!table.seats.contains(&player), SoluckyError::AlreadySeated);
    table.seats[at] = player;
    table.seated += 1;
    table.pot = table.pot.checked_add(entry).ok_or(SoluckyError::Overflow)?;
    let pot = table.pot;
    purse.spend(entry, false)?;
    emit!(BlackjackJoined {
        table: ctx.accounts.blackjack_table.key(),
        player,
        seat,
        pot,
    });
    Ok(())
}

/// A seated player takes the entry back to their purse before the first
/// hand. Open during a pause too.
#[derive(Accounts)]
pub struct LeaveBlackjackTable<'info> {
    /// The purse's owner or its browser key.
    pub player: Signer<'info>,
    #[account(mut)]
    pub purse: Account<'info, Purse>,
    #[account(
        mut,
        seeds = [BLACKJACK_SEED, blackjack_table.creator.as_ref(), &blackjack_table.nonce.to_le_bytes()],
        bump = blackjack_table.bump,
        constraint = blackjack_table.status == BlackjackStatus::Open @ SoluckyError::PokerNotOpen
    )]
    pub blackjack_table: Account<'info, BlackjackTable>,
}

pub fn handle_leave_blackjack_table(ctx: Context<LeaveBlackjackTable>) -> Result<()> {
    let purse = &mut ctx.accounts.purse;
    purse.check_player(ctx.accounts.player.key, Clock::get()?.unix_timestamp)?;
    let player = purse.owner;
    let table = &mut ctx.accounts.blackjack_table;
    let at = table
        .seats
        .iter()
        .position(|seat| *seat == player)
        .ok_or(SoluckyError::NotSeated)?;
    let entry = table.entry;
    table.seats[at] = Pubkey::default();
    table.seated -= 1;
    table.pot -= entry;
    purse.chips = purse
        .chips
        .checked_add(entry)
        .ok_or(SoluckyError::Overflow)?;
    emit!(BlackjackLeft {
        table: ctx.accounts.blackjack_table.key(),
        player,
        seat: at as u8,
    });
    Ok(())
}

/// The creator (or their browser key) closes a table nobody sits at; its
/// rent goes back to the cashier.
#[derive(Accounts)]
pub struct CancelBlackjackTable<'info> {
    pub signer: Signer<'info>,
    /// The creator's purse: who may act for them.
    #[account(constraint = purse.owner == blackjack_table.creator @ SoluckyError::Unauthorized)]
    pub purse: Account<'info, Purse>,
    #[account(
        mut,
        close = cashier,
        seeds = [BLACKJACK_SEED, blackjack_table.creator.as_ref(), &blackjack_table.nonce.to_le_bytes()],
        bump = blackjack_table.bump,
        constraint = blackjack_table.status == BlackjackStatus::Open @ SoluckyError::PokerNotOpen,
        constraint = blackjack_table.seated == 0 @ SoluckyError::PokerNotEmpty
    )]
    pub blackjack_table: Account<'info, BlackjackTable>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
}

pub fn handle_cancel_blackjack_table(ctx: Context<CancelBlackjackTable>) -> Result<()> {
    ctx.accounts
        .purse
        .check_player(ctx.accounts.signer.key, Clock::get()?.unix_timestamp)
}

/// The dealer's key, checked against the one the config's authority set.
#[derive(Accounts)]
pub struct StartBlackjackTable<'info> {
    pub signer: Signer<'info>,
    #[account(
        seeds = [DEALER_SEED],
        bump = dealer.bump,
        constraint = dealer.key == signer.key() @ SoluckyError::NotDealer
    )]
    pub dealer: Account<'info, Dealer>,
    #[account(
        mut,
        seeds = [BLACKJACK_SEED, blackjack_table.creator.as_ref(), &blackjack_table.nonce.to_le_bytes()],
        bump = blackjack_table.bump,
        constraint = blackjack_table.status == BlackjackStatus::Open @ SoluckyError::PokerNotOpen
    )]
    pub blackjack_table: Account<'info, BlackjackTable>,
}

/// The first hand, once every seat is taken: from here nobody leaves.
pub fn handle_start_blackjack_table(ctx: Context<StartBlackjackTable>) -> Result<()> {
    let table = &mut ctx.accounts.blackjack_table;
    require!(
        usize::from(table.seated) == table.seat_count(),
        SoluckyError::BlackjackNotFull
    );
    table.status = BlackjackStatus::Playing;
    table.started_at = Clock::get()?.unix_timestamp;
    emit!(BlackjackStarted {
        table: table.key(),
        started_at: table.started_at,
    });
    Ok(())
}

/// The dealer reports the side that won. The remaining accounts are that
/// side's purses, in seat order.
#[derive(Accounts)]
pub struct SettleBlackjackTable<'info> {
    pub signer: Signer<'info>,
    #[account(
        seeds = [DEALER_SEED],
        bump = dealer.bump,
        constraint = dealer.key == signer.key() @ SoluckyError::NotDealer
    )]
    pub dealer: Account<'info, Dealer>,
    #[account(
        mut,
        seeds = [BLACKJACK_SEED, blackjack_table.creator.as_ref(), &blackjack_table.nonce.to_le_bytes()],
        bump = blackjack_table.bump,
        constraint = blackjack_table.status == BlackjackStatus::Playing @ SoluckyError::PokerNotPlaying
    )]
    pub blackjack_table: Account<'info, BlackjackTable>,
    /// CHECK: the table's creator's purse, which takes a tenth of the pot;
    /// checked when it is paid.
    #[account(mut)]
    pub creator_purse: UncheckedAccount<'info>,
}

/// Pays the table into purses: the house's fee and the creator's tenth come
/// off the pot, and the winning side's players share the rest equally (what
/// rounding leaves goes to the side's first seat).
pub fn handle_settle_blackjack_table<'info>(
    ctx: Context<'info, SettleBlackjackTable<'info>>,
    side: u8,
) -> Result<()> {
    let purses = ctx.remaining_accounts;
    let table = &mut ctx.accounts.blackjack_table;
    require!(side < 2, SoluckyError::InvalidPlaces);
    let first = if side == 0 {
        0
    } else {
        usize::from(table.sides[0])
    };
    let count = usize::from(table.sides[usize::from(side)]);
    require!(purses.len() == count, SoluckyError::InvalidPlaces);

    let (prize, royalty, fee) = prize_of(table.pot, table.fee_bps, BLACKJACK_CREATOR_BPS);
    let payout = prize / count as u64;
    let dust = prize - payout * count as u64;

    table.status = BlackjackStatus::Settled;
    table.winner = side;
    table.payout = payout;
    table.royalty = royalty;
    table.fee = fee;
    table.settled_at = Clock::get()?.unix_timestamp;

    let winners = &table.seats[first..first + count];
    for (i, (purse, seat)) in purses.iter().zip(winners).enumerate() {
        let amount = if i == 0 { payout + dust } else { payout };
        credit_purse(purse, seat, amount, 0)?;
    }
    if royalty > 0 {
        credit_purse(&ctx.accounts.creator_purse, &table.creator, royalty, 0)?;
    }
    emit!(BlackjackSettled {
        table: ctx.accounts.blackjack_table.key(),
        side,
        payout,
        royalty,
        fee,
    });
    Ok(())
}

/// Anyone refunds a table the dealer did not settle in an hour: every entry
/// goes back in full, with no fee and nothing for the creator. The remaining
/// accounts are the purses of the taken seats, in seat order.
#[derive(Accounts)]
pub struct RefundBlackjackTable<'info> {
    #[account(
        mut,
        seeds = [BLACKJACK_SEED, blackjack_table.creator.as_ref(), &blackjack_table.nonce.to_le_bytes()],
        bump = blackjack_table.bump,
        constraint = matches!(blackjack_table.status, BlackjackStatus::Open | BlackjackStatus::Playing)
            @ SoluckyError::PokerNotPlaying
    )]
    pub blackjack_table: Account<'info, BlackjackTable>,
}

pub fn handle_refund_blackjack_table<'info>(
    ctx: Context<'info, RefundBlackjackTable<'info>>,
) -> Result<()> {
    let now = Clock::get()?.unix_timestamp;
    let table = &mut ctx.accounts.blackjack_table;
    require!(
        now >= table.refundable_at(),
        SoluckyError::BlackjackRefundTooEarly
    );
    let purses = ctx.remaining_accounts;
    require!(
        purses.len() == usize::from(table.seated),
        SoluckyError::InvalidPlaces
    );
    let seats = table.seats;
    let entry = table.entry;
    let pot = table.pot;
    table.status = BlackjackStatus::Refunded;
    table.settled_at = now;

    let taken = seats.iter().filter(|seat| **seat != Pubkey::default());
    for (purse, seat) in purses.iter().zip(taken) {
        credit_purse(purse, seat, entry, 0)?;
    }
    emit!(BlackjackRefunded {
        table: ctx.accounts.blackjack_table.key(),
        pot,
    });
    Ok(())
}

/// Anyone closes a paid or refunded table an hour later: its rent goes back
/// to the cashier.
#[derive(Accounts)]
pub struct CloseBlackjackTable<'info> {
    #[account(
        mut,
        close = cashier,
        seeds = [BLACKJACK_SEED, blackjack_table.creator.as_ref(), &blackjack_table.nonce.to_le_bytes()],
        bump = blackjack_table.bump,
        constraint = matches!(blackjack_table.status, BlackjackStatus::Settled | BlackjackStatus::Refunded)
            @ SoluckyError::PokerNotOver
    )]
    pub blackjack_table: Account<'info, BlackjackTable>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
}

pub fn handle_close_blackjack_table(ctx: Context<CloseBlackjackTable>) -> Result<()> {
    let table = &ctx.accounts.blackjack_table;
    require!(
        Clock::get()?.unix_timestamp >= table.settled_at.saturating_add(PRUNE_DELAY_SECONDS),
        SoluckyError::PokerCloseTooEarly
    );
    Ok(())
}
