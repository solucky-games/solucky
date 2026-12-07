use anchor_lang::prelude::*;

use crate::{
    constants::{
        CASHIER_SEED, CONFIG_SEED, DEALER_SEED, GAME_SEED, MAX_ROYALTY_BPS, NO_SEAT, POKER,
        POKER_MAX_LATE_SECONDS, POKER_MAX_SEATS, POKER_SEED, PRUNE_DELAY_SECONDS,
    },
    error::SoluckyError,
    events::{PokerChipsBought, PokerLeft, PokerOpened, PokerRefunded, PokerSettled, PokerStarted},
    state::{Cashier, Config, Dealer, Game, PokerStatus, PokerTable, PokerTerms, Purse},
    utils::{credit_purse, pay_from_cashier, prize_of, share},
};

/// The config's authority names the key that deals poker.
#[derive(Accounts)]
pub struct SetDealer<'info> {
    #[account(mut)]
    pub authority: Signer<'info>,
    #[account(
        seeds = [CONFIG_SEED],
        bump = config.bump,
        has_one = authority @ SoluckyError::Unauthorized
    )]
    pub config: Account<'info, Config>,
    #[account(
        init_if_needed,
        payer = authority,
        space = 8 + Dealer::INIT_SPACE,
        seeds = [DEALER_SEED],
        bump
    )]
    pub dealer: Account<'info, Dealer>,
    pub system_program: Program<'info, System>,
}

pub fn handle_set_dealer(ctx: Context<SetDealer>, key: Pubkey) -> Result<()> {
    ctx.accounts.dealer.key = key;
    ctx.accounts.dealer.bump = ctx.bumps.dealer;
    Ok(())
}

/// Anyone opens a poker table with their terms; it sells seats at once. The
/// signer fronts its rent, which the cashier pays back and gets back when the
/// table closes.
#[derive(Accounts)]
#[instruction(nonce: u64)]
pub struct OpenPokerTable<'info> {
    /// The purse's owner or its browser key.
    #[account(mut)]
    pub signer: Signer<'info>,
    /// The creator's purse: who the table is.
    pub purse: Account<'info, Purse>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(seeds = [GAME_SEED, &[POKER]], bump = game.bump)]
    pub game: Account<'info, Game>,
    #[account(
        init,
        payer = signer,
        space = 8 + PokerTable::INIT_SPACE,
        seeds = [POKER_SEED, purse.owner.as_ref(), &nonce.to_le_bytes()],
        bump
    )]
    pub poker_table: Account<'info, PokerTable>,
    pub system_program: Program<'info, System>,
}

pub fn handle_open_poker_table(
    ctx: Context<OpenPokerTable>,
    nonce: u64,
    terms: PokerTerms,
) -> Result<()> {
    require!(!ctx.accounts.config.paused, SoluckyError::Paused);
    let now = Clock::get()?.unix_timestamp;
    ctx.accounts
        .purse
        .check_player(ctx.accounts.signer.key, now)?;
    let game = &ctx.accounts.game;
    let shares = terms.payout_bps;
    require!(
        (2..=POKER_MAX_SEATS).contains(&terms.seats)
            && terms.min_buy_in >= game.ticket_price
            && terms.min_buy_in <= terms.max_buy_in
            && terms.small_blind > 0
            // A player who buys the least can post a big blind.
            && terms.small_blind <= terms.min_buy_in / 2
            && terms.late_seconds <= POKER_MAX_LATE_SECONDS
            && terms.royalty_bps <= MAX_ROYALTY_BPS
            // First place takes the most, no paid place comes after an unpaid one.
            && shares[0] >= shares[1]
            && shares[1] >= shares[2]
            && shares.iter().map(|bps| u32::from(*bps)).sum::<u32>() == 10_000,
        SoluckyError::InvalidTerms
    );

    let creator = ctx.accounts.purse.owner;
    let fee_bps = game.fee_bps;
    ctx.accounts.poker_table.set_inner(PokerTable {
        status: PokerStatus::Open,
        creator,
        nonce,
        terms,
        fee_bps,
        seated: 0,
        seats: [Pubkey::default(); 9],
        paid: [0; 9],
        pot: 0,
        opened_at: now,
        started_at: 0,
        winners: [Pubkey::default(); 3],
        payouts: [0; 3],
        royalty: 0,
        fee: 0,
        settled_at: 0,
        bump: ctx.bumps.poker_table,
    });
    emit!(PokerOpened {
        table: ctx.accounts.poker_table.key(),
        creator,
        terms,
        fee_bps,
    });
    pay_from_cashier(
        &ctx.accounts.cashier.to_account_info(),
        &ctx.accounts.signer.to_account_info(),
        Rent::get()?.minimum_balance(8 + PokerTable::INIT_SPACE),
    )
}

/// A player buys in with chips from their purse: sits at a free seat, or adds
/// to their own stack. Until the first hand, and then for the table's late
/// entry. `terms` are what the buyer saw: a table closed and opened again at
/// the same address with other terms is refused.
#[derive(Accounts)]
pub struct BuyPokerChips<'info> {
    /// The purse's owner or its browser key.
    pub buyer: Signer<'info>,
    #[account(mut)]
    pub purse: Account<'info, Purse>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        mut,
        seeds = [POKER_SEED, poker_table.creator.as_ref(), &poker_table.nonce.to_le_bytes()],
        bump = poker_table.bump
    )]
    pub poker_table: Account<'info, PokerTable>,
}

pub fn handle_buy_poker_chips(
    ctx: Context<BuyPokerChips>,
    seat: u8,
    amount: u64,
    terms: PokerTerms,
) -> Result<()> {
    require!(!ctx.accounts.config.paused, SoluckyError::Paused);
    let now = Clock::get()?.unix_timestamp;
    let purse = &mut ctx.accounts.purse;
    purse.check_player(ctx.accounts.buyer.key, now)?;
    let buyer = purse.owner;
    let table = &mut ctx.accounts.poker_table;
    require!(terms == table.terms, SoluckyError::PokerChanged);
    let selling = match table.status {
        PokerStatus::Open => true,
        PokerStatus::Playing => {
            now < table
                .started_at
                .saturating_add(i64::from(terms.late_seconds))
        }
        _ => false,
    };
    require!(selling, SoluckyError::PokerBuyClosed);
    require!(
        amount >= terms.min_buy_in && amount <= terms.max_buy_in,
        SoluckyError::InvalidBuyIn
    );
    require!(seat < terms.seats, SoluckyError::SeatTaken);

    let at = usize::from(seat);
    if table.seats[at] == Pubkey::default() {
        require!(!table.seats.contains(&buyer), SoluckyError::AlreadySeated);
        table.seats[at] = buyer;
        table.seated += 1;
    } else {
        require!(table.seats[at] == buyer, SoluckyError::SeatTaken);
    }
    table.paid[at] = table.paid[at]
        .checked_add(amount)
        .ok_or(SoluckyError::Overflow)?;
    table.pot = table
        .pot
        .checked_add(amount)
        .ok_or(SoluckyError::Overflow)?;
    let pot = table.pot;
    purse.spend(amount, false)?;
    emit!(PokerChipsBought {
        table: ctx.accounts.poker_table.key(),
        player: buyer,
        seat,
        amount,
        pot,
    });
    Ok(())
}

/// A seated player takes their buy-in back to their purse before the first
/// hand. Open during a pause too.
#[derive(Accounts)]
pub struct LeavePokerTable<'info> {
    /// The purse's owner or its browser key.
    pub player: Signer<'info>,
    #[account(mut)]
    pub purse: Account<'info, Purse>,
    #[account(
        mut,
        seeds = [POKER_SEED, poker_table.creator.as_ref(), &poker_table.nonce.to_le_bytes()],
        bump = poker_table.bump,
        constraint = poker_table.status == PokerStatus::Open @ SoluckyError::PokerNotOpen
    )]
    pub poker_table: Account<'info, PokerTable>,
}

pub fn handle_leave_poker_table(ctx: Context<LeavePokerTable>) -> Result<()> {
    let purse = &mut ctx.accounts.purse;
    purse.check_player(ctx.accounts.player.key, Clock::get()?.unix_timestamp)?;
    let player = purse.owner;
    let table = &mut ctx.accounts.poker_table;
    let at = table
        .seats
        .iter()
        .position(|seat| *seat == player)
        .ok_or(SoluckyError::NotSeated)?;
    let amount = table.paid[at];
    table.seats[at] = Pubkey::default();
    table.paid[at] = 0;
    table.seated -= 1;
    table.pot -= amount;
    purse.chips = purse
        .chips
        .checked_add(amount)
        .ok_or(SoluckyError::Overflow)?;
    emit!(PokerLeft {
        table: ctx.accounts.poker_table.key(),
        player,
        seat: at as u8,
        amount,
    });
    Ok(())
}

/// The creator (or their browser key) closes a table nobody sits at; its
/// rent goes back to the cashier.
#[derive(Accounts)]
pub struct CancelPokerTable<'info> {
    pub signer: Signer<'info>,
    /// The creator's purse: who may act for them.
    #[account(constraint = purse.owner == poker_table.creator @ SoluckyError::Unauthorized)]
    pub purse: Account<'info, Purse>,
    #[account(
        mut,
        close = cashier,
        seeds = [POKER_SEED, poker_table.creator.as_ref(), &poker_table.nonce.to_le_bytes()],
        bump = poker_table.bump,
        constraint = poker_table.status == PokerStatus::Open @ SoluckyError::PokerNotOpen,
        constraint = poker_table.seated == 0 @ SoluckyError::PokerNotEmpty
    )]
    pub poker_table: Account<'info, PokerTable>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
}

pub fn handle_cancel_poker_table(ctx: Context<CancelPokerTable>) -> Result<()> {
    ctx.accounts
        .purse
        .check_player(ctx.accounts.signer.key, Clock::get()?.unix_timestamp)
}

/// The dealer's key, checked against the one the config's authority set.
#[derive(Accounts)]
pub struct StartPokerTable<'info> {
    pub signer: Signer<'info>,
    #[account(
        seeds = [DEALER_SEED],
        bump = dealer.bump,
        constraint = dealer.key == signer.key() @ SoluckyError::NotDealer
    )]
    pub dealer: Account<'info, Dealer>,
    #[account(
        mut,
        seeds = [POKER_SEED, poker_table.creator.as_ref(), &poker_table.nonce.to_le_bytes()],
        bump = poker_table.bump,
        constraint = poker_table.status == PokerStatus::Open @ SoluckyError::PokerNotOpen
    )]
    pub poker_table: Account<'info, PokerTable>,
}

/// The first hand: from here nobody leaves, and late entry counts down.
pub fn handle_start_poker_table(ctx: Context<StartPokerTable>) -> Result<()> {
    let table = &mut ctx.accounts.poker_table;
    require!(table.seated >= 2, SoluckyError::PokerNeedsPlayers);
    table.status = PokerStatus::Playing;
    table.started_at = Clock::get()?.unix_timestamp;
    emit!(PokerStarted {
        table: table.key(),
        started_at: table.started_at,
    });
    Ok(())
}

/// The dealer reports the places. The remaining accounts are the purses of
/// those places, first place first.
#[derive(Accounts)]
pub struct SettlePokerTable<'info> {
    pub signer: Signer<'info>,
    #[account(
        seeds = [DEALER_SEED],
        bump = dealer.bump,
        constraint = dealer.key == signer.key() @ SoluckyError::NotDealer
    )]
    pub dealer: Account<'info, Dealer>,
    #[account(
        mut,
        seeds = [POKER_SEED, poker_table.creator.as_ref(), &poker_table.nonce.to_le_bytes()],
        bump = poker_table.bump,
        constraint = poker_table.status == PokerStatus::Playing @ SoluckyError::PokerNotPlaying
    )]
    pub poker_table: Account<'info, PokerTable>,
    /// CHECK: the table's creator's purse, which takes the royalty; checked
    /// when it is paid.
    #[account(mut)]
    pub creator_purse: UncheckedAccount<'info>,
}

/// Pays the table into purses. The dealer only says who finished where: the
/// places are as many as the terms pay (or as many players as there are, if
/// fewer), each a different seated player, and their shares are the table's.
/// A share with no place, and what rounding leaves, go to first place.
pub fn handle_settle_poker_table<'info>(
    ctx: Context<'info, SettlePokerTable<'info>>,
    places: [u8; 3],
) -> Result<()> {
    let purses = ctx.remaining_accounts;
    let table = &mut ctx.accounts.poker_table;
    let count = table.paid_places().min(usize::from(table.seated));
    require!(
        purses.len() == count
            && places[count..].iter().all(|seat| *seat == NO_SEAT)
            && places[..count].iter().enumerate().all(|(i, seat)| {
                usize::from(*seat) < table.seats.len()
                    && table.seats[usize::from(*seat)] != Pubkey::default()
                    && !places[..i].contains(seat)
            }),
        SoluckyError::InvalidPlaces
    );

    let (prize, royalty, fee) = prize_of(table.pot, table.fee_bps, table.terms.royalty_bps);
    let mut payouts = [0u64; 3];
    let mut winners = [Pubkey::default(); 3];
    for i in 0..count {
        payouts[i] = share(prize, table.terms.payout_bps[i]);
        winners[i] = table.seats[usize::from(places[i])];
    }
    payouts[0] += prize - payouts.iter().sum::<u64>();

    table.status = PokerStatus::Settled;
    table.winners = winners;
    table.payouts = payouts;
    table.fee = fee;
    table.settled_at = Clock::get()?.unix_timestamp;
    table.royalty = royalty;
    let creator = table.creator;

    for i in 0..count {
        credit_purse(&purses[i], &winners[i], payouts[i], 0)?;
    }
    if royalty > 0 {
        credit_purse(&ctx.accounts.creator_purse, &creator, royalty, 0)?;
    }
    emit!(PokerSettled {
        table: ctx.accounts.poker_table.key(),
        winners,
        payouts,
        royalty,
        fee,
    });
    Ok(())
}

/// Anyone refunds a table the dealer did not settle in a day: every buy-in
/// goes back in full, with no fee and no royalty. The remaining accounts
/// are the purses of the taken seats, in seat order.
#[derive(Accounts)]
pub struct RefundPokerTable<'info> {
    #[account(
        mut,
        seeds = [POKER_SEED, poker_table.creator.as_ref(), &poker_table.nonce.to_le_bytes()],
        bump = poker_table.bump,
        constraint = matches!(poker_table.status, PokerStatus::Open | PokerStatus::Playing)
            @ SoluckyError::PokerNotPlaying
    )]
    pub poker_table: Account<'info, PokerTable>,
}

pub fn handle_refund_poker_table<'info>(
    ctx: Context<'info, RefundPokerTable<'info>>,
) -> Result<()> {
    let now = Clock::get()?.unix_timestamp;
    let table = &mut ctx.accounts.poker_table;
    require!(
        now >= table.refundable_at(),
        SoluckyError::PokerRefundTooEarly
    );
    let purses = ctx.remaining_accounts;
    require!(
        purses.len() == usize::from(table.seated),
        SoluckyError::InvalidPlaces
    );
    let seats = table.seats;
    let paid = table.paid;
    let pot = table.pot;
    table.status = PokerStatus::Refunded;
    table.settled_at = now;

    let taken = (0..seats.len()).filter(|i| seats[*i] != Pubkey::default());
    for (purse, at) in purses.iter().zip(taken) {
        credit_purse(purse, &seats[at], paid[at], 0)?;
    }
    emit!(PokerRefunded {
        table: ctx.accounts.poker_table.key(),
        pot,
    });
    Ok(())
}

/// Anyone closes a paid or refunded table an hour later: its rent goes back
/// to the cashier.
#[derive(Accounts)]
pub struct ClosePokerTable<'info> {
    #[account(
        mut,
        close = cashier,
        seeds = [POKER_SEED, poker_table.creator.as_ref(), &poker_table.nonce.to_le_bytes()],
        bump = poker_table.bump,
        constraint = matches!(poker_table.status, PokerStatus::Settled | PokerStatus::Refunded)
            @ SoluckyError::PokerNotOver
    )]
    pub poker_table: Account<'info, PokerTable>,
    #[account(mut, seeds = [CASHIER_SEED], bump = cashier.bump)]
    pub cashier: Account<'info, Cashier>,
}

pub fn handle_close_poker_table(ctx: Context<ClosePokerTable>) -> Result<()> {
    let table = &ctx.accounts.poker_table;
    require!(
        Clock::get()?.unix_timestamp >= table.settled_at.saturating_add(PRUNE_DELAY_SECONDS),
        SoluckyError::PokerCloseTooEarly
    );
    Ok(())
}
