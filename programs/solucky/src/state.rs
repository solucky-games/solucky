use anchor_lang::prelude::*;

use crate::{
    constants::{DRAW_DELAY_SLOTS, GUESS, TABLE_MAX_SIDE},
    error::SoluckyError,
    utils::period_seconds,
};

/// Global settings. Only `authority` can change them.
#[account]
#[derive(InitSpace)]
pub struct Config {
    pub authority: Pubkey,
    /// Receives what the authority withdraws from the cashier.
    pub treasury: Pubkey,
    /// Highest number a ticket can carry (inclusive), in every game. Changes
    /// only apply to rounds opened afterwards.
    pub max_number: u32,
    /// Stops new rounds from opening. Rounds already on sale keep selling
    /// until they end, and closing, drawing and claiming always stay open,
    /// so a pause can never lock a pot.
    pub paused: bool,
    pub bump: u8,
}

/// One of the four games: `DAILY`, `HOURLY`, `GUESS` or `ROULETTE`. Price
/// and fee changes only apply to rounds opened afterwards.
#[account]
#[derive(InitSpace)]
pub struct Game {
    pub kind: u8,
    /// Price of one ticket, in chips.
    pub ticket_price: u64,
    /// House fee, in basis points of the pot. Capped at `MAX_FEE_BPS`. The
    /// roulette's is its edge: its bets pay their fair odds less this.
    pub fee_bps: u16,
    /// Chips left over by the last draw. They join the pot of the next round
    /// drawn. The roulette's is its jackpot: every bet adds `JACKPOT_BPS` of
    /// its stake, and a spin that hits it pays 90% of it.
    pub carry: u64,
    /// Guess only: the number of the round on sale.
    pub current_round: u32,
    /// The bonus chips in `carry`.
    pub carry_bonus: u64,
    pub bump: u8,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum RoundStatus {
    /// Selling tickets.
    Open,
    /// Lotteries: sales are over and `target_slot` is pinned.
    /// Guess: the first `sealed_count` guesses wait for their check; sales go
    /// on until `target_slot`.
    Closed,
    /// The winner is known; waiting for the prize to be paid.
    Drawn,
    /// The winner was paid.
    Settled,
}

/// One round of a game. Its pot is counted in chips, taken from the players'
/// purses; the account only holds its rent, which the cashier fronts, and
/// stays on-chain as the round's public record.
///
/// Daily and hourly rounds are followed in the same account by the sorted
/// list of their numbers, 4 bytes (u32 LE) each, so the draw can find the
/// closest one. A roulette round is followed by its board (`utils::Board`):
/// what its bets win on each number. Settled roulette rounds are closed an
/// hour after they end (`prune_round`).
#[account]
#[derive(InitSpace)]
pub struct Round {
    pub kind: u8,
    /// Days (`DAILY`), hours (`HOURLY`) or minutes (`ROULETTE`) since the
    /// Unix epoch, or the round number (`GUESS`).
    pub period: u32,
    pub status: RoundStatus,
    /// Ticket price, fee and highest number copied when the round opened.
    pub ticket_price: u64,
    pub fee_bps: u16,
    pub max_number: u32,
    pub ticket_count: u32,
    /// Chips staked, plus the carry joined at the draw.
    pub pot: u64,
    /// Rolling SHA-256 of every purchase in the round (for `GUESS`, of every
    /// purchase made while no guesses were waiting for a check).
    pub entropy: [u8; 32],
    /// Slot pinned by `close_round`; the draw uses it or the next produced slot.
    pub target_slot: u64,
    /// Guess only: guesses checked by earlier draws, and guesses sealed for
    /// the pending one. Purchases are numbered in order, so these are counts
    /// of the first tickets.
    pub checked: u32,
    pub sealed_count: u32,
    /// Slot whose hash the draw used, and that hash, as read from SlotHashes.
    pub draw_slot: u64,
    pub slot_hash: [u8; 32],
    /// `sha256(entropy || slot_hash || draw_slot || round)`.
    pub randomness: [u8; 32],
    /// Lotteries only: `randomness[..8] % (max_number + 1)`.
    pub drawn_number: u32,
    /// The winning ticket's purchase index and number.
    pub winning_index: u32,
    pub winning_number: u32,
    pub winner: Pubkey,
    pub winner_country: [u8; 2],
    /// Set by the draw: the winner's 80% and the house fee. The rest of the
    /// pot went to the game's carry. Roulette: what the spin's winning bets
    /// win at their odds, all of them together (the jackpot on top), and what
    /// its bets gave the jackpot.
    pub payout: u64,
    pub fee: u64,
    /// The bonus chips in `pot`, and in each winner's `payout`: a pot pays in
    /// its own mix, so bonus chips only turn into chips by beating someone
    /// else's.
    pub bonus: u64,
    pub payout_bonus: u64,
    pub bump: u8,
}

impl Round {
    pub fn is_lottery(&self) -> bool {
        self.kind != GUESS
    }

    /// When sales end, or `None` for Guess rounds, which end with a hit.
    pub fn ends_at(&self) -> Option<i64> {
        period_seconds(self.kind).map(|seconds| (i64::from(self.period) + 1) * seconds)
    }
}

/// A number held by one player in one round. Its address is derived from the
/// round and the number, so each number can only be sold once per round.
#[account]
#[derive(InitSpace)]
pub struct Ticket {
    pub round: Pubkey,
    pub owner: Pubkey,
    pub number: u32,
    /// Purchase order within the round, starting at 0.
    pub index: u32,
    /// ISO 3166-1 alpha-2 code in uppercase ASCII, or `[0, 0]` if undisclosed.
    pub country: [u8; 2],
    pub created_at: i64,
    pub bump: u8,
}

/// Roulette: `stake` chips on the numbers whose bits are set in `mask` (bit
/// `n` is number `n`), paying their odds if the ball stops on one of them. A
/// number, a section and a colour are all one of these.
#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, Debug)]
pub struct Stake {
    pub mask: u128,
    pub stake: u64,
}

/// A player's bets in one roulette round, against the house: what they win
/// if the ball stops on each number, and what they staked, `bonus` of it
/// bonus chips. A win pays in that same mix. Closing it gives its rent back
/// to the cashier: `claim_bet` for a winner, `close_bet` for the others.
/// `round` is at 8 and `owner` at 40, for filters.
#[account]
#[derive(InitSpace)]
pub struct Bet {
    pub round: Pubkey,
    pub owner: Pubkey,
    /// ISO 3166-1 alpha-2 code in uppercase ASCII, or `[0, 0]` if undisclosed.
    pub country: [u8; 2],
    pub wins: [u64; 100],
    pub staked: u64,
    pub bonus: u64,
    pub bump: u8,
}

/// The roulette's bank, the house's side of every bet: it takes the chips
/// staked (less the jackpot's share) and pays the wins. `held` is what it may
/// owe: the worst case of the rounds not drawn yet and the wins not paid
/// yet, never more than `BANK_RISK_BPS` of `chips`. Anyone can add chips to
/// it (`fund_bank`); bonus chips never reach it.
#[account]
#[derive(InitSpace)]
pub struct Bank {
    pub chips: u64,
    pub held: u64,
    pub bump: u8,
}

/// The house's cashier: sells chips for SOL at Pyth's SOL/USD price and buys
/// them back, less `SELL_FEE_BPS`. Its lamports above rent back the chips,
/// and it fronts the rent of every account a game opens, which comes back
/// when the account closes.
#[account]
#[derive(InitSpace)]
pub struct Cashier {
    /// The chests on sale: bit `i` is `CHEST_CHIPS[i]`. A byte until there
    /// were nine chests: `widen_cashier` widens a cashier opened before.
    pub chests: u16,
    pub bump: u8,
}

/// A player's chips. `chips` play every game and can be sold; `bonus`, the
/// discount part of a chest, only plays the house games (the lotteries, Guess
/// and the roulette) and is never sold. A browser key the owner approves,
/// `delegate`, can play them until `expires_at` without asking the wallet;
/// only the owner can sell. `owner` is at 8, for filters.
#[account]
#[derive(InitSpace)]
pub struct Purse {
    pub owner: Pubkey,
    pub delegate: Pubkey,
    /// The delegate stops at this time (cluster clock, Unix seconds).
    pub expires_at: i64,
    pub chips: u64,
    pub bonus: u64,
    pub bump: u8,
}

impl Purse {
    /// Whether `key` may play these chips now: the owner, or its delegate
    /// until it expires.
    pub fn check_player(&self, key: &Pubkey, now: i64) -> Result<()> {
        if *key == self.owner {
            return Ok(());
        }
        require_keys_eq!(*key, self.delegate, SoluckyError::NotSessionKey);
        require!(now < self.expires_at, SoluckyError::SessionExpired);
        Ok(())
    }

    /// Takes `amount` chips, the bonus ones first where they play. Returns
    /// how many of them were bonus.
    pub fn spend(&mut self, amount: u64, with_bonus: bool) -> Result<u64> {
        let bonus = if with_bonus {
            self.bonus.min(amount)
        } else {
            0
        };
        let chips = amount - bonus;
        require!(self.chips >= chips, SoluckyError::NotEnoughChips);
        self.chips -= chips;
        self.bonus -= bonus;
        Ok(bonus)
    }
}

/// A player's username, minted on-chain: lowercase, and its address comes
/// from the name, so nobody else can claim it. The player's profile may show
/// it in any case. Its owner can release it, which closes it and refunds the
/// rent.
#[account]
#[derive(InitSpace)]
pub struct Username {
    pub owner: Pubkey,
    #[max_len(15)]
    pub name: String,
    pub bump: u8,
}

/// A side of a baccarat table: the hand its player backs.
#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum Side {
    Player,
    Banker,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum TableStatus {
    /// Selling the seats of a hand; a seated player can still leave.
    Open,
    /// The entries are in and `target_slot` is pinned; anyone deals once it passes.
    Joined,
    /// The last hand was dealt and paid. If rounds are left, the next player
    /// to join opens the next hand.
    Dealt,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum Outcome {
    Pending,
    Player,
    Banker,
    Tie,
}

/// A baccarat table: its creator sets the entry, the seats of each side and
/// how many hands it plays. Players pay the entry for a seat on Player or
/// Banker; the hand is dealt when every seat is taken or when the creator
/// starts it, and the winning side shares the pot less the house's fee and
/// the creator's royalty. Entries and prizes are chips in the players'
/// purses; the account only holds its rent, which the cashier fronts. Its
/// fields are in a fixed order (`status` at 8, `creator` at 9) for the
/// lobby's filters; new fields only go at the end.
#[account]
#[derive(InitSpace)]
pub struct Table {
    pub status: TableStatus,
    pub creator: Pubkey,
    /// What a seat costs each hand, in chips.
    pub entry: u64,
    /// The creator's own number for the table's address.
    pub nonce: u64,
    /// The game's fee when the table opened.
    pub fee_bps: u16,
    /// Seats of Player and of Banker, 1 to `TABLE_MAX_SIDE` each.
    pub sides: [u8; 2],
    /// Player's seats from 0, Banker's from `TABLE_MAX_SIDE`; the default
    /// key is a free seat. After a deal they stay as that hand's players.
    pub seats: [Pubkey; 8],
    /// Hands the table plays, 0 for no limit.
    pub rounds: u16,
    /// Hands dealt so far.
    pub round: u16,
    /// Slot pinned when the hand starts; the deal uses it or the next produced slot.
    pub target_slot: u64,
    /// Slot whose hash the deal used, that hash, and
    /// `sha256(slot_hash || draw_slot || table || round)`.
    pub draw_slot: u64,
    pub slot_hash: [u8; 32],
    pub randomness: [u8; 32],
    /// Cards 0 to 51 (rank `c % 13` from the ace, suit `c / 13`), `NO_CARD`
    /// for a third card not drawn.
    pub player_cards: [u8; 3],
    pub banker_cards: [u8; 3],
    pub outcome: Outcome,
    /// The last hand's entries.
    pub pot: u64,
    /// What each winner of the last hand got, or the entry back on a tie.
    pub payout: u64,
    /// The house's take of every hand.
    pub fee: u64,
    pub dealt_at: i64,
    pub bump: u8,
}

impl Table {
    /// The seats of a side.
    pub fn seats_of(&self, side: Side) -> core::ops::Range<usize> {
        let (from, count) = match side {
            Side::Player => (0, self.sides[0]),
            Side::Banker => (TABLE_MAX_SIDE, self.sides[1]),
        };
        usize::from(from)..usize::from(from + count)
    }

    pub fn taken(&self, side: Side) -> usize {
        self.seats[self.seats_of(side)]
            .iter()
            .filter(|seat| **seat != Pubkey::default())
            .count()
    }

    /// The seated wallets, in seat order: the accounts a deal or a cancel pays.
    pub fn seated(&self) -> impl Iterator<Item = &Pubkey> {
        self.seats.iter().filter(|seat| **seat != Pubkey::default())
    }

    pub fn has_rounds_left(&self) -> bool {
        self.rounds == 0 || self.round < self.rounds
    }

    /// Pins the slot whose hash, unknown to everyone now, deals the hand.
    pub fn pin(&mut self, slot: u64) -> Result<()> {
        self.status = TableStatus::Joined;
        self.target_slot = slot
            .checked_add(DRAW_DELAY_SLOTS)
            .ok_or(SoluckyError::Overflow)?;
        Ok(())
    }
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum MatchStatus {
    /// Waiting for a second player; its opener can cancel it.
    Waiting,
    /// Both stakes are in and `target_slot` is pinned; anyone deals once it passes.
    Dealing,
    /// On the board, against the clocks.
    Playing,
    /// Decided; waiting for `settle_match` to pay.
    Over,
    /// Paid.
    Settled,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum MatchResult {
    Pending,
    /// The opener's seat won.
    Seat0,
    /// The joiner's seat won.
    Seat1,
    Draw,
}

impl MatchResult {
    pub fn won_by(seat: u8) -> Self {
        if seat == 0 {
            Self::Seat0
        } else {
            Self::Seat1
        }
    }
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum EndReason {
    Pending,
    Checkmate,
    /// A draw: the seat to move had no move and was not in check.
    Stalemate,
    /// A draw: neither seat had a piece left that can mate.
    Material,
    /// A draw both seats agreed to.
    Agreed,
    /// A clock ran out: a loss, or a draw if the other seat could not mate.
    Time,
    Resigned,
    /// A draw: the match reached `QUEENS_MAX_PLIES` moves.
    MoveCap,
}

/// A match of Queens between two players, for the same stake each, in chips
/// from their purses; `settle_match` pays them out. The account only holds
/// its rent, which the cashier fronts. Its fields are in a fixed order
/// (`status` at 8, the tiers at 9 and 10, the players at 11 and 43) for the
/// lobby's filters; new fields only go at the end.
#[account]
#[derive(InitSpace)]
pub struct Match {
    pub status: MatchStatus,
    /// Index of the stake in `QUEENS_STAKES` and of the clock in `QUEENS_CLOCKS`.
    pub stake_tier: u8,
    pub time_tier: u8,
    /// The opener (seat 0) and the joiner (seat 1). While the match waits,
    /// seat 1 is the only wallet that may join (a rematch), or the default
    /// key for anyone.
    pub players: [Pubkey; 2],
    /// For each seat, a key its browser keeps: it can make the seat's moves,
    /// and nothing else, without asking the wallet.
    pub delegates: [Pubkey; 2],
    /// The opener's own number for the match's address.
    pub nonce: u64,
    /// Each player's stake, in chips, and the game's fee when the match opened.
    pub stake: u64,
    pub fee_bps: u16,
    /// While waiting: the last slot a second player can join at.
    pub expires_slot: u64,
    /// Slot pinned by `join_match`; the deal uses it or the next produced slot.
    pub target_slot: u64,
    /// Slot whose hash dealt the match, and that hash. The deal is
    /// `queens::deal(sha256("queens" || slot_hash || draw_slot || match))`.
    pub draw_slot: u64,
    pub slot_hash: [u8; 32],
    /// Each seat's army as dealt: its queens in the low two bits, its wildcard above.
    pub armies: [u8; 2],
    /// The 64 squares (`queens::Board`).
    pub board: [u8; 64],
    /// The seat to move, the moves played, and the last one (from, to).
    pub turn: u8,
    pub plies: u16,
    pub last_move: [u8; 2],
    /// Slots each seat has left, and the slot the seat to move's clock started.
    pub clocks: [u64; 2],
    pub turn_slot: u64,
    /// A standing draw offer: 0 for none, or 1 + the seat that made it.
    pub draw_offer: u8,
    pub result: MatchResult,
    pub reason: EndReason,
    /// The winner's amount, or each player's stake back on a draw.
    pub payout: u64,
    pub fee: u64,
    pub ended_at: i64,
    pub bump: u8,
}

impl Match {
    /// The seat a key plays for: its wallet's or its browser key's.
    pub fn seat_of(&self, key: &Pubkey) -> Option<u8> {
        (0..2u8).find(|&seat| {
            self.players[seat as usize] == *key || self.delegates[seat as usize] == *key
        })
    }

    /// Slots the seat to move has used since its clock started.
    pub fn elapsed(&self, slot: u64) -> u64 {
        slot.saturating_sub(self.turn_slot)
            .saturating_sub(crate::constants::QUEENS_GRACE_SLOTS)
    }

    /// Whether the seat to move is out of time.
    pub fn flag_fell(&self, slot: u64) -> bool {
        self.elapsed(slot) > self.clocks[self.turn as usize]
    }

    /// Ends the match. The winner gets both stakes less the fee; a draw gives
    /// each stake back, with no fee.
    pub fn finish(&mut self, result: MatchResult, reason: EndReason, now: i64) {
        // `open_match` checked that both stakes fit in a u64; the fee is at most 20% of them.
        (self.payout, self.fee) = if result == MatchResult::Draw {
            (self.stake, 0)
        } else {
            let fee = crate::utils::fee_for(self.stake * 2, self.fee_bps);
            (self.stake * 2 - fee, fee)
        };
        self.result = result;
        self.reason = reason;
        self.status = MatchStatus::Over;
        self.ended_at = now;
    }
}

/// The key that deals poker and blackjack and reports each table's result.
/// The config's authority sets it. It can start and settle tables, nothing
/// else: it never holds a chip of a table, and the shares it pays are the
/// table's own.
#[account]
#[derive(InitSpace)]
pub struct Dealer {
    pub key: Pubkey,
    pub bump: u8,
}

/// A poker table's terms, set by its creator when it opens and never changed.
/// Amounts in chips.
#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub struct PokerTerms {
    /// Seats at the table: 2 to 9.
    pub seats: u8,
    /// The least and the most a player pays each time they buy chips.
    pub min_buy_in: u64,
    pub max_buy_in: u64,
    /// The first small blind; the big blind is twice it.
    pub small_blind: u64,
    /// The blinds double every this many seconds; 0 keeps them.
    pub level_seconds: u32,
    /// Seconds after the first hand in which players may still buy chips.
    pub late_seconds: u32,
    /// The creator's share of the chips sold, at most 30%.
    pub royalty_bps: u16,
    /// The shares of the prize of the first, second and third place; they
    /// add up to 100%, and a place with 0 is not paid.
    pub payout_bps: [u16; 3],
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum PokerStatus {
    /// Selling chips before the first hand: a player can still leave.
    Open,
    /// The dealer started it. It sells chips until late entry closes.
    Playing,
    /// The places were paid.
    Settled,
    /// Nobody settled it in time: every buy-in went back.
    Refunded,
}

/// A poker table: it counts every buy-in, chips from the players' purses,
/// until the dealer reports the places and the prizes go back to purses. The
/// account only holds its rent, which the cashier fronts. Its fields are in a
/// fixed order (`status` at 8, `creator` at 9) for the lobby's filters; new
/// fields only go at the end.
#[account]
#[derive(InitSpace)]
pub struct PokerTable {
    pub status: PokerStatus,
    /// Who opened the table, and takes the royalty.
    pub creator: Pubkey,
    pub nonce: u64,
    pub terms: PokerTerms,
    /// House fee copied from the game when the table opened.
    pub fee_bps: u16,
    /// Seats taken.
    pub seated: u8,
    /// Each seat's player, or the default key if it is free.
    pub seats: [Pubkey; 9],
    /// Chips each seat bought, all its buys together.
    pub paid: [u64; 9],
    /// Every buy-in: what the prizes, the royalty and the fee are taken from.
    pub pot: u64,
    pub opened_at: i64,
    pub started_at: i64,
    /// The paid places, first place first, and what each was paid.
    pub winners: [Pubkey; 3],
    pub payouts: [u64; 3],
    pub royalty: u64,
    pub fee: u64,
    pub settled_at: i64,
    pub bump: u8,
}

impl PokerTable {
    /// Paid places in the terms: 1 to 3.
    pub fn paid_places(&self) -> usize {
        self.terms.payout_bps.iter().filter(|bps| **bps > 0).count()
    }

    /// From this time on, anyone can refund a table that was not settled.
    pub fn refundable_at(&self) -> i64 {
        self.started_at
            .max(self.opened_at)
            .saturating_add(crate::constants::POKER_LIFE_SECONDS)
    }
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, InitSpace, Debug)]
pub enum BlackjackStatus {
    /// Taking players before the first hand: a player can still leave.
    Open,
    /// Every seat is taken and the dealer started it.
    Playing,
    /// The winning side was paid.
    Settled,
    /// Nobody settled it in time: every entry went back.
    Refunded,
}

/// A blackjack table: it counts every entry, chips from the players' purses,
/// until the dealer reports the winning side and its players are paid. The
/// account only holds its rent, which the cashier fronts. Its fields are in a
/// fixed order (`status` at 8, `creator` at 9) for the lobby's filters; new
/// fields only go at the end.
#[account]
#[derive(InitSpace)]
pub struct BlackjackTable {
    pub status: BlackjackStatus,
    /// Who opened the table, and takes a tenth of its pot.
    pub creator: Pubkey,
    pub nonce: u64,
    /// Chips every seat pays.
    pub entry: u64,
    /// Players on each side, 1 to 3: the first side has the first seats.
    pub sides: [u8; 2],
    /// Hands a side must win.
    pub target: u8,
    /// House fee copied from the game when the table opened.
    pub fee_bps: u16,
    /// Seats taken.
    pub seated: u8,
    /// Each seat's player, or the default key if it is free.
    pub seats: [Pubkey; 6],
    /// Every entry: what the prize, the creator's share and the fee are taken from.
    pub pot: u64,
    pub opened_at: i64,
    pub started_at: i64,
    /// The side that won, and what each of its players was paid.
    pub winner: u8,
    pub payout: u64,
    pub royalty: u64,
    pub fee: u64,
    pub settled_at: i64,
    pub bump: u8,
}

impl BlackjackTable {
    pub fn seat_count(&self) -> usize {
        usize::from(self.sides[0] + self.sides[1])
    }

    /// From this time on, anyone can refund a table that was not settled.
    pub fn refundable_at(&self) -> i64 {
        self.started_at
            .max(self.opened_at)
            .saturating_add(crate::constants::BLACKJACK_LIFE_SECONDS)
    }
}
