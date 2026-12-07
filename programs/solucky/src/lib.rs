//! S☉Lucky: four lottery games and baccarat on Solana.
//!
//! In the daily and hourly lotteries, players buy numbered tickets at a fixed
//! price; a number can only be held by one ticket per round. Once the period
//! is over anyone can close the round and draw a random number: the closest
//! held number wins. In Guess the number, guesses are checked in batches
//! until one finds the round's number. The winner gets 80% of the pot, the
//! house fee comes out of the rest, and what is left carries over to the
//! game's next round.
//!
//! In the roulette, a round every minute, players stake what they choose on
//! the numbers 0 to 99 of a wheel. The closest number with a stake wins,
//! the distance wrapping around the wheel; on it, the highest stake takes
//! 50% of the round's bets, and equal highest stakes split it. The house fee
//! comes out of the other half and the rest joins the weekly pot. On
//! Saturday and Sunday (UTC) each draw hits the weekly pot with one chance
//! in the minutes the weekend has left: the round's winners then take 90% of
//! it. The weekly pot also pays the rent of the rounds it opens, and gets it
//! back when an old round is pruned. Every step after a purchase is
//! permissionless.
//!
//! Baccarat is played one side against the other: a creator opens a table
//! with an entry and the seats of Player and of Banker, players pay the
//! entry for a seat, and a slot pinned when the hand starts deals it; anyone
//! can deal it, and the deal pays the winning side, the creator's royalty
//! and the house's fee (`baccarat.rs` holds the rules).
//!
//! Copyright (c) 2022-2026 Nexow, Inc. (https://nexow.studio). MIT License.

pub mod baccarat;
pub mod constants;
pub mod error;
pub mod events;
pub mod instructions;
pub mod queens;
pub mod state;
pub mod utils;

use anchor_lang::prelude::*;

pub use constants::*;
pub use instructions::*;
pub use state::*;

declare_id!("JCupk8SMKzCzApb7LbW3LHryrj7ZN9i1sGo6w2cSQLdF");

#[program]
pub mod solucky {
    use super::*;

    /// Creates the config. Only the program's upgrade authority can call it.
    pub fn initialize(ctx: Context<Initialize>, max_number: u32) -> Result<()> {
        instructions::initialize::handle_initialize(ctx, max_number)
    }

    /// Changes the config. A new `max_number` applies to the next rounds.
    pub fn update_config(ctx: Context<UpdateConfig>, update: ConfigUpdate) -> Result<()> {
        instructions::update_config::handle_update_config(ctx, update)
    }

    /// Opens a game, or changes its price and fee for the next rounds.
    pub fn set_game(
        ctx: Context<SetGame>,
        kind: u8,
        ticket_price: u64,
        fee_bps: u16,
    ) -> Result<()> {
        instructions::set_game::handle_set_game(ctx, kind, ticket_price, fee_bps)
    }

    /// Buys `number` in the game's round on sale, opening the round if
    /// needed. Fails if the round's ticket price is above `max_price`.
    pub fn buy_ticket(
        ctx: Context<BuyTicket>,
        kind: u8,
        period: u32,
        number: u32,
        country: [u8; 2],
        max_price: u64,
    ) -> Result<()> {
        instructions::buy_ticket::handle_buy_ticket(ctx, kind, period, number, country, max_price)
    }

    /// Buys several numbers in the game's round on sale, one ticket account
    /// each (passed as remaining accounts, in order). Numbers someone already
    /// holds are skipped. With a quick-buy session, its key signs, the session
    /// pays and the tickets belong to the session's owner.
    pub fn buy_tickets<'info>(
        ctx: Context<'info, BuyTickets<'info>>,
        kind: u8,
        period: u32,
        numbers: Vec<u32>,
        country: [u8; 2],
        max_price: u64,
    ) -> Result<()> {
        instructions::buy_tickets::handle_buy_tickets(
            ctx, kind, period, numbers, country, max_price,
        )
    }

    /// Starts a quick-buy session for a key the owner's browser keeps, or
    /// changes its key and end, and adds `deposit` lamports to its budget.
    pub fn open_session(
        ctx: Context<OpenSession>,
        delegate: Pubkey,
        expires_at: i64,
        deposit: u64,
    ) -> Result<()> {
        instructions::open_session::handle_open_session(ctx, delegate, expires_at, deposit)
    }

    /// Ends a quick-buy session; everything it holds goes back to the owner.
    pub fn close_session(ctx: Context<CloseSession>) -> Result<()> {
        instructions::close_session::handle_close_session(ctx)
    }

    /// Mints `name` (lowercase) to the signer: fails if anyone holds it.
    pub fn claim_username(ctx: Context<ClaimUsername>, name: String) -> Result<()> {
        instructions::username::handle_claim_username(ctx, name)
    }

    /// Frees the owner's username and refunds its rent.
    pub fn release_username(ctx: Context<ReleaseUsername>) -> Result<()> {
        instructions::username::handle_release_username(ctx)
    }

    /// Ends a finished lottery round, or seals a Guess round's unchecked
    /// guesses, and pins the slot that will seed the draw.
    pub fn close_round(ctx: Context<CloseRound>) -> Result<()> {
        instructions::close_round::handle_close_round(ctx)
    }

    /// Picks the winner from the pinned slot's hash: the closest number in a
    /// lottery, or whether a sealed batch of guesses found the number.
    pub fn draw_round(ctx: Context<DrawRound>) -> Result<()> {
        instructions::draw_round::handle_draw_round(ctx)
    }

    /// Pays the winner.
    pub fn claim_prize(ctx: Context<ClaimPrize>) -> Result<()> {
        instructions::claim_prize::handle_claim_prize(ctx)
    }

    /// Sends a settled round's house fee to the treasury.
    pub fn collect_fee(ctx: Context<CollectFee>) -> Result<()> {
        instructions::collect_fee::handle_collect_fee(ctx)
    }

    /// Returns a settled round's ticket rent to its owner.
    pub fn close_ticket(ctx: Context<CloseTicket>) -> Result<()> {
        instructions::close_ticket::handle_close_ticket(ctx)
    }

    /// Roulette: stakes lamports on numbers of the round on sale, opening
    /// the round if needed. Each entry puts its stake on every number of its
    /// mask. With a quick-buy session, its key signs, the session pays and
    /// the bet belongs to the session's owner.
    pub fn place_bets(
        ctx: Context<PlaceBets>,
        period: u32,
        bets: Vec<Stake>,
        country: [u8; 2],
    ) -> Result<()> {
        instructions::place_bets::handle_place_bets(ctx, period, bets, country)
    }

    /// Roulette: pays a winning bet and gives its rent back.
    pub fn claim_bet(ctx: Context<ClaimBet>) -> Result<()> {
        instructions::claim_bet::handle_claim_bet(ctx)
    }

    /// Roulette: gives back the rent of a bet that did not win.
    pub fn close_bet(ctx: Context<CloseBet>) -> Result<()> {
        instructions::close_bet::handle_close_bet(ctx)
    }

    /// Closes a settled roulette round an hour after it ends; its rent goes
    /// to the weekly pot.
    pub fn prune_round(ctx: Context<PruneRound>) -> Result<()> {
        instructions::prune_round::handle_prune_round(ctx)
    }

    /// Adds lamports to a lottery game's carry (the roulette's weekly pot),
    /// and counts any its balance holds beyond rent and carry.
    pub fn fund_pot(ctx: Context<FundPot>, amount: u64) -> Result<()> {
        instructions::fund_pot::handle_fund_pot(ctx, amount)
    }

    /// Opens a baccarat table with its terms; with a `side`, its creator
    /// takes a seat.
    pub fn open_table(
        ctx: Context<OpenTable>,
        nonce: u64,
        entry: u64,
        sides: [u8; 2],
        rounds: u16,
        side: Option<Side>,
    ) -> Result<()> {
        instructions::open_table::handle_open_table(ctx, nonce, entry, sides, rounds, side)
    }

    /// Pays the entry for a seat on a side; the last seat pins the slot
    /// that deals the hand.
    pub fn join_table(ctx: Context<JoinTable>, side: Side, entry: u64, fee_bps: u16) -> Result<()> {
        instructions::join_table::handle_join_table(ctx, side, entry, fee_bps)
    }

    /// Gives a seated player's entry back before the hand starts.
    pub fn leave_table(ctx: Context<LeaveTable>) -> Result<()> {
        instructions::leave_table::handle_leave_table(ctx)
    }

    /// The creator starts a hand before the table is full.
    pub fn start_table(ctx: Context<StartTable>) -> Result<()> {
        instructions::leave_table::handle_start_table(ctx)
    }

    /// The creator ends a table between hands: entries back, rent back.
    pub fn cancel_table<'info>(ctx: Context<'info, CancelTable<'info>>) -> Result<()> {
        instructions::cancel_table::handle_cancel_table(ctx)
    }

    /// Deals a table from the pinned slot's hash and pays the winning side.
    pub fn deal_table<'info>(ctx: Context<'info, DealTable<'info>>) -> Result<()> {
        instructions::deal_table::handle_deal_table(ctx)
    }

    /// Closes a table an hour after its last deal: the house's take to the
    /// treasury, the rent back to the creator.
    pub fn close_table(ctx: Context<CloseTable>) -> Result<()> {
        instructions::close_table::handle_close_table(ctx)
    }

    /// Opens a Queens match and stakes on it: it waits for a second player
    /// (`invited`, or anyone if it is the default key). `delegate` is a key
    /// the opener's browser keeps to make the moves.
    pub fn open_match(
        ctx: Context<OpenMatch>,
        nonce: u64,
        stake_tier: u8,
        time_tier: u8,
        delegate: Pubkey,
        invited: Pubkey,
    ) -> Result<()> {
        instructions::queens_match::handle_open_match(
            ctx, nonce, stake_tier, time_tier, delegate, invited,
        )
    }

    /// Takes the second seat of a waiting match for the same stake, and pins
    /// the slot that will deal it.
    pub fn join_match(
        ctx: Context<JoinMatch>,
        delegate: Pubkey,
        stake: u64,
        fee_bps: u16,
    ) -> Result<()> {
        instructions::queens_match::handle_join_match(ctx, delegate, stake, fee_bps)
    }

    /// Keeps a waiting match open for another 90 seconds.
    pub fn keep_match(ctx: Context<SeatAction>) -> Result<()> {
        instructions::queens_match::handle_keep_match(ctx)
    }

    /// Gives a waiting match's stake and rent back to its opener: its opener
    /// at any time, anyone once nobody kept it waiting.
    pub fn cancel_match(ctx: Context<CancelMatch>) -> Result<()> {
        instructions::queens_match::handle_cancel_match(ctx)
    }

    /// Deals a joined match from the pinned slot's hash: the armies, their
    /// squares and the seat that moves first.
    pub fn deal_match(ctx: Context<DealMatch>) -> Result<()> {
        instructions::queens_match::handle_deal_match(ctx)
    }

    /// Plays the move from one square to another, as the match's move number
    /// `ply`, and ends the match if it mates or draws.
    pub fn play_move(ctx: Context<SeatAction>, ply: u16, from: u8, to: u8) -> Result<()> {
        instructions::queens_match::handle_play_move(ctx, ply, from, to)
    }

    /// Offers a draw at move number `ply`, or accepts the other seat's offer.
    pub fn offer_draw(ctx: Context<SeatAction>, ply: u16) -> Result<()> {
        instructions::queens_match::handle_offer_draw(ctx, ply)
    }

    /// Gives up the match.
    pub fn resign_match(ctx: Context<SeatAction>) -> Result<()> {
        instructions::queens_match::handle_resign_match(ctx)
    }

    /// Ends a match whose seat to move ran out of time.
    pub fn claim_timeout(ctx: Context<ClaimTimeout>) -> Result<()> {
        instructions::queens_match::handle_claim_timeout(ctx)
    }

    /// Pays a finished match: the winner, or each player on a draw.
    pub fn settle_match(ctx: Context<SettleMatch>) -> Result<()> {
        instructions::queens_match::handle_settle_match(ctx)
    }

    /// Closes a paid match an hour after it ended: the fee to the treasury,
    /// the rent back to the opener.
    pub fn close_match(ctx: Context<CloseMatch>) -> Result<()> {
        instructions::queens_match::handle_close_match(ctx)
    }

    /// Sets the key that deals poker and reports its tables.
    pub fn set_dealer(ctx: Context<SetDealer>, key: Pubkey) -> Result<()> {
        instructions::poker_table::handle_set_dealer(ctx, key)
    }

    /// Opens a poker table with its creator's terms.
    pub fn open_poker_table(
        ctx: Context<OpenPokerTable>,
        nonce: u64,
        terms: PokerTerms,
    ) -> Result<()> {
        instructions::poker_table::handle_open_poker_table(ctx, nonce, terms)
    }

    /// Buys chips at a poker table: takes a free seat, or adds to the
    /// buyer's own. `terms` are the ones the buyer accepted.
    pub fn buy_poker_chips(
        ctx: Context<BuyPokerChips>,
        seat: u8,
        amount: u64,
        terms: PokerTerms,
    ) -> Result<()> {
        instructions::poker_table::handle_buy_poker_chips(ctx, seat, amount, terms)
    }

    /// Leaves a poker table before its first hand, with the buy-in back.
    pub fn leave_poker_table(ctx: Context<LeavePokerTable>) -> Result<()> {
        instructions::poker_table::handle_leave_poker_table(ctx)
    }

    /// Gives the rent of a poker table nobody sits at back to its creator.
    pub fn cancel_poker_table(ctx: Context<CancelPokerTable>) -> Result<()> {
        instructions::poker_table::handle_cancel_poker_table(ctx)
    }

    /// The dealer starts a poker table with two players or more.
    pub fn start_poker_table(ctx: Context<StartPokerTable>) -> Result<()> {
        instructions::poker_table::handle_start_poker_table(ctx)
    }

    /// The dealer reports a poker table's places, first place first: the
    /// prizes go to their wallets, the royalty to the creator.
    pub fn settle_poker_table<'info>(
        ctx: Context<'info, SettlePokerTable<'info>>,
        places: [u8; 3],
    ) -> Result<()> {
        instructions::poker_table::handle_settle_poker_table(ctx, places)
    }

    /// Sends every buy-in of a poker table back, a day after it started
    /// without being settled.
    pub fn refund_poker_table<'info>(ctx: Context<'info, RefundPokerTable<'info>>) -> Result<()> {
        instructions::poker_table::handle_refund_poker_table(ctx)
    }

    /// Closes a paid or refunded poker table an hour later: the house's
    /// take to the treasury, the rent back to the creator.
    pub fn close_poker_table(ctx: Context<ClosePokerTable>) -> Result<()> {
        instructions::poker_table::handle_close_poker_table(ctx)
    }

    /// Opens a blackjack table: the entry, the players on each side and the
    /// hands a side must win.
    pub fn open_blackjack_table(
        ctx: Context<OpenBlackjackTable>,
        nonce: u64,
        entry: u64,
        sides: [u8; 2],
        target: u8,
    ) -> Result<()> {
        instructions::blackjack_table::handle_open_blackjack_table(ctx, nonce, entry, sides, target)
    }

    /// Takes a free seat at a blackjack table for its entry. `entry` is the
    /// one the player accepted.
    pub fn join_blackjack_table(
        ctx: Context<JoinBlackjackTable>,
        seat: u8,
        entry: u64,
    ) -> Result<()> {
        instructions::blackjack_table::handle_join_blackjack_table(ctx, seat, entry)
    }

    /// Leaves a blackjack table before its first hand, with the entry back.
    pub fn leave_blackjack_table(ctx: Context<LeaveBlackjackTable>) -> Result<()> {
        instructions::blackjack_table::handle_leave_blackjack_table(ctx)
    }

    /// Gives the rent of a blackjack table nobody sits at back to its creator.
    pub fn cancel_blackjack_table(ctx: Context<CancelBlackjackTable>) -> Result<()> {
        instructions::blackjack_table::handle_cancel_blackjack_table(ctx)
    }

    /// The dealer starts a blackjack table whose seats are all taken.
    pub fn start_blackjack_table(ctx: Context<StartBlackjackTable>) -> Result<()> {
        instructions::blackjack_table::handle_start_blackjack_table(ctx)
    }

    /// The dealer reports the side that won a blackjack table: its players
    /// share the prize, a tenth of the pot goes to the creator.
    pub fn settle_blackjack_table<'info>(
        ctx: Context<'info, SettleBlackjackTable<'info>>,
        side: u8,
    ) -> Result<()> {
        instructions::blackjack_table::handle_settle_blackjack_table(ctx, side)
    }

    /// Sends every entry of a blackjack table back, an hour after it started
    /// without being settled.
    pub fn refund_blackjack_table<'info>(
        ctx: Context<'info, RefundBlackjackTable<'info>>,
    ) -> Result<()> {
        instructions::blackjack_table::handle_refund_blackjack_table(ctx)
    }

    /// Closes a paid or refunded blackjack table an hour later: the house's
    /// take to the treasury, the rent back to the creator.
    pub fn close_blackjack_table(ctx: Context<CloseBlackjackTable>) -> Result<()> {
        instructions::blackjack_table::handle_close_blackjack_table(ctx)
    }
}
