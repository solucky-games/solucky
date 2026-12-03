use anchor_lang::{
    prelude::*,
    system_program::{transfer, Transfer},
};

use crate::{
    constants::{
        BLACKJACK, BLACKJACK_CREATOR_BPS, BLACKJACK_MAX_SIDE, BLACKJACK_SEED, BLACKJACK_TARGETS,
        CONFIG_SEED, DEALER_SEED, GAME_SEED, PRUNE_DELAY_SECONDS,
    },
    error::SoluckyError,
    events::{
        BlackjackJoined, BlackjackLeft, BlackjackOpened, BlackjackRefunded, BlackjackSettled,
        BlackjackStarted,
    },
    state::{BlackjackStatus, BlackjackTable, Config, Dealer, Game},
    utils::prize_of,
};

/// Anyone opens a blackjack table: two sides of 1 to 3 seats, the entry every
/// seat pays, and the hands a side must win. Its creator pays its rent and
/// gets it back when the table closes.
#[derive(Accounts)]
#[instruction(nonce: u64)]
pub struct OpenBlackjackTable<'info> {
    #[account(mut)]
    pub creator: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(seeds = [GAME_SEED, &[BLACKJACK]], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(
        init,
        payer = creator,
        space = 8 + BlackjackTable::INIT_SPACE,
        seeds = [BLACKJACK_SEED, creator.key().as_ref(), &nonce.to_le_bytes()],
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
    let game = &ctx.accounts.game;
    // The entry is at least the game's price, itself above what an empty
    // wallet needs: the smallest winner's share (3 against 1) is paid whole.
    require!(
        entry >= game.ticket_price
            && sides
                .iter()
                .all(|side| (1..=BLACKJACK_MAX_SIDE).contains(side))
            && BLACKJACK_TARGETS.contains(&target),
        SoluckyError::InvalidTerms
    );

    let creator = ctx.accounts.creator.key();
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
        opened_at: Clock::get()?.unix_timestamp,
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
    Ok(())
}

/// A player takes a free seat and pays the entry. `entry` is what the player
/// saw: a table closed and opened again at the same address with another
/// entry is refused.
#[derive(Accounts)]
pub struct JoinBlackjackTable<'info> {
    #[account(mut)]
    pub player: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        seeds = [BLACKJACK_SEED, blackjack_table.creator.as_ref(), &blackjack_table.nonce.to_le_bytes()],
        bump = blackjack_table.bump,
        constraint = blackjack_table.status == BlackjackStatus::Open @ SoluckyError::PokerNotOpen
    )]
    pub blackjack_table: Account<'info, BlackjackTable>,
    pub system_program: Program<'info, System>,
}

pub fn handle_join_blackjack_table(
    ctx: Context<JoinBlackjackTable>,
    seat: u8,
    entry: u64,
) -> Result<()> {
    require!(!ctx.accounts.config.paused, SoluckyError::Paused);
    let player = ctx.accounts.player.key();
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

    transfer(
        CpiContext::new(
            System::id(),
            Transfer {
                from: ctx.accounts.player.to_account_info(),
                to: ctx.accounts.blackjack_table.to_account_info(),
            },
        ),
        entry,
    )?;
    emit!(BlackjackJoined {
        table: ctx.accounts.blackjack_table.key(),
        player,
        seat,
        pot,
    });
    Ok(())
}

/// A seated player takes the entry back before the first hand. Open during a
/// pause too.
#[derive(Accounts)]
pub struct LeaveBlackjackTable<'info> {
    #[account(mut)]
    pub player: Signer<'info>,
    #[account(
        mut,
        seeds = [BLACKJACK_SEED, blackjack_table.creator.as_ref(), &blackjack_table.nonce.to_le_bytes()],
        bump = blackjack_table.bump,
        constraint = blackjack_table.status == BlackjackStatus::Open @ SoluckyError::PokerNotOpen
    )]
    pub blackjack_table: Account<'info, BlackjackTable>,
}

pub fn handle_leave_blackjack_table(ctx: Context<LeaveBlackjackTable>) -> Result<()> {
    let player = ctx.accounts.player.key();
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
    ctx.accounts.blackjack_table.sub_lamports(entry)?;
    ctx.accounts.player.add_lamports(entry)?;
    emit!(BlackjackLeft {
        table: ctx.accounts.blackjack_table.key(),
        player,
        seat: at as u8,
    });
    Ok(())
}

/// The creator closes a table nobody sits at and takes its rent back.
#[derive(Accounts)]
pub struct CancelBlackjackTable<'info> {
    #[account(mut)]
    pub creator: Signer<'info>,
    #[account(
        mut,
        close = creator,
        has_one = creator,
        seeds = [BLACKJACK_SEED, blackjack_table.creator.as_ref(), &blackjack_table.nonce.to_le_bytes()],
        bump = blackjack_table.bump,
        constraint = blackjack_table.status == BlackjackStatus::Open @ SoluckyError::PokerNotOpen,
        constraint = blackjack_table.seated == 0 @ SoluckyError::PokerNotEmpty
    )]
    pub blackjack_table: Account<'info, BlackjackTable>,
}

pub fn handle_cancel_blackjack_table(_ctx: Context<CancelBlackjackTable>) -> Result<()> {
    Ok(())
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
/// side's wallets, in seat order.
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
    /// CHECK: the table's creator, who takes a tenth of the pot.
    #[account(mut, address = blackjack_table.creator)]
    pub creator: UncheckedAccount<'info>,
}

/// Pays the table: the house's fee and the creator's tenth come off the pot,
/// and the winning side's players share the rest equally (what rounding
/// leaves goes to the side's first seat). Amounts come from the entries
/// counted, never the balance: anyone can send lamports here.
pub fn handle_settle_blackjack_table<'info>(
    ctx: Context<'info, SettleBlackjackTable<'info>>,
    side: u8,
) -> Result<()> {
    let wallets = ctx.remaining_accounts;
    let table = &mut ctx.accounts.blackjack_table;
    require!(side < 2, SoluckyError::InvalidPlaces);
    let first = if side == 0 {
        0
    } else {
        usize::from(table.sides[0])
    };
    let count = usize::from(table.sides[usize::from(side)]);
    require!(wallets.len() == count, SoluckyError::InvalidPlaces);
    for (wallet, seat) in wallets.iter().zip(&table.seats[first..first + count]) {
        require_keys_eq!(wallet.key(), *seat, SoluckyError::InvalidPlaces);
    }

    let (prize, royalty, fee) = prize_of(table.pot, table.fee_bps, BLACKJACK_CREATOR_BPS);
    let payout = prize / count as u64;
    let dust = prize - payout * count as u64;

    table.status = BlackjackStatus::Settled;
    table.winner = side;
    table.payout = payout;
    table.royalty = royalty;
    table.fee = fee;
    table.settled_at = Clock::get()?.unix_timestamp;
    // A share too small to open an empty wallet waits for the close, which
    // sends the creator everything left but the fee.
    let creator = &ctx.accounts.creator;
    let pays_now = creator.lamports() + royalty >= Rent::get()?.minimum_balance(0);

    for (i, wallet) in wallets.iter().enumerate() {
        let amount = if i == 0 { payout + dust } else { payout };
        ctx.accounts.blackjack_table.sub_lamports(amount)?;
        wallet.add_lamports(amount)?;
    }
    if pays_now {
        ctx.accounts.blackjack_table.sub_lamports(royalty)?;
        ctx.accounts.creator.add_lamports(royalty)?;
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
/// accounts are the wallets of the taken seats, in seat order.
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
    let wallets = ctx.remaining_accounts;
    require!(
        wallets.len() == usize::from(table.seated),
        SoluckyError::InvalidPlaces
    );
    let seats = table.seats;
    let entry = table.entry;
    let pot = table.pot;
    table.status = BlackjackStatus::Refunded;
    table.settled_at = now;

    let taken = seats.iter().filter(|seat| **seat != Pubkey::default());
    for (wallet, seat) in wallets.iter().zip(taken) {
        require_keys_eq!(wallet.key(), *seat, SoluckyError::InvalidPlaces);
        ctx.accounts.blackjack_table.sub_lamports(entry)?;
        wallet.add_lamports(entry)?;
    }
    emit!(BlackjackRefunded {
        table: ctx.accounts.blackjack_table.key(),
        pot,
    });
    Ok(())
}

/// Anyone closes a paid or refunded table an hour later: the house's take
/// goes to the treasury in the config, and the rent to the creator, with a
/// share that was too small to pay on its own.
#[derive(Accounts)]
pub struct CloseBlackjackTable<'info> {
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        close = creator,
        seeds = [BLACKJACK_SEED, blackjack_table.creator.as_ref(), &blackjack_table.nonce.to_le_bytes()],
        bump = blackjack_table.bump,
        constraint = matches!(blackjack_table.status, BlackjackStatus::Settled | BlackjackStatus::Refunded)
            @ SoluckyError::PokerNotOver
    )]
    pub blackjack_table: Account<'info, BlackjackTable>,
    /// CHECK: the table's creator, who paid its rent.
    #[account(mut, address = blackjack_table.creator)]
    pub creator: UncheckedAccount<'info>,
    /// CHECK: must be the treasury in the config.
    #[account(mut, address = config.treasury)]
    pub treasury: UncheckedAccount<'info>,
}

pub fn handle_close_blackjack_table(ctx: Context<CloseBlackjackTable>) -> Result<()> {
    let table = &ctx.accounts.blackjack_table;
    require!(
        Clock::get()?.unix_timestamp >= table.settled_at.saturating_add(PRUNE_DELAY_SECONDS),
        SoluckyError::PokerCloseTooEarly
    );
    let fee = table.fee;
    if fee > 0 {
        ctx.accounts.blackjack_table.sub_lamports(fee)?;
        ctx.accounts.treasury.add_lamports(fee)?;
    }
    Ok(())
}
