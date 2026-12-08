use anchor_lang::prelude::*;

use crate::state::{Outcome, Side, Stake};

#[event]
pub struct ConfigUpdated {
    pub authority: Pubkey,
    pub treasury: Pubkey,
    pub max_number: u32,
    pub paused: bool,
}

#[event]
pub struct GameUpdated {
    pub kind: u8,
    pub ticket_price: u64,
    pub fee_bps: u16,
}

#[event]
pub struct TicketPurchased {
    pub kind: u8,
    pub period: u32,
    pub owner: Pubkey,
    pub number: u32,
    pub index: u32,
    pub country: [u8; 2],
    pub pot: u64,
}

#[event]
pub struct RoundClosed {
    pub kind: u8,
    pub period: u32,
    /// Lotteries: every ticket. Guess: the guesses sealed for the next check.
    pub ticket_count: u32,
    pub pot: u64,
    pub target_slot: u64,
}

#[event]
pub struct RoundDrawn {
    pub kind: u8,
    pub period: u32,
    pub slot: u64,
    pub slot_hash: [u8; 32],
    pub randomness: [u8; 32],
    /// Guess: false when the batch missed and the round goes on.
    pub won: bool,
    pub drawn_number: u32,
    pub winning_index: u32,
    pub winning_number: u32,
    pub carry_in: u64,
    pub payout: u64,
    pub fee: u64,
    pub carry_out: u64,
}

/// A player bought chest `chest`: `chips` chips and `bonus` bonus chips,
/// for `lamports`.
#[event]
pub struct ChipsBought {
    pub owner: Pubkey,
    pub chest: u8,
    pub chips: u64,
    pub bonus: u64,
    pub lamports: u64,
}

/// A player sold `chips` chips back for `lamports`, the cashier's fee taken.
#[event]
pub struct ChipsSold {
    pub owner: Pubkey,
    pub chips: u64,
    pub lamports: u64,
}

/// A player staked `staked` chips in a roulette round, on the numbers of
/// each entry.
#[event]
pub struct BetPlaced {
    pub period: u32,
    pub owner: Pubkey,
    pub country: [u8; 2],
    pub bets: Vec<Stake>,
    pub staked: u64,
    pub pot: u64,
}

/// Chips were added to a lottery game's carry (the roulette's jackpot).
#[event]
pub struct PotFunded {
    pub kind: u8,
    pub funder: Pubkey,
    pub amount: u64,
    pub carry: u64,
}

/// Chips were added to the roulette's bank.
#[event]
pub struct BankFunded {
    pub funder: Pubkey,
    pub amount: u64,
    pub chips: u64,
}

/// The authority took chips out of the roulette's bank into its purse.
#[event]
pub struct BankWithdrawn {
    pub authority: Pubkey,
    pub amount: u64,
    pub chips: u64,
}

/// A settled roulette round was closed; its rent went back to the cashier.
#[event]
pub struct RoundPruned {
    pub kind: u8,
    pub period: u32,
    pub rent: u64,
}

#[event]
pub struct PrizeClaimed {
    pub kind: u8,
    pub period: u32,
    pub winner: Pubkey,
    pub number: u32,
    pub payout: u64,
    pub fee: u64,
}

#[event]
pub struct TableOpened {
    pub table: Pubkey,
    pub creator: Pubkey,
    pub entry: u64,
    pub sides: [u8; 2],
    pub rounds: u16,
    pub fee_bps: u16,
}

#[event]
pub struct TableJoined {
    pub table: Pubkey,
    pub player: Pubkey,
    pub side: Side,
    pub seat: u8,
}

#[event]
pub struct TableLeft {
    pub table: Pubkey,
    pub player: Pubkey,
}

/// A hand's slot was pinned: the table filled, its creator started it, or
/// an expired slot was pinned again.
#[event]
pub struct TableStarted {
    pub table: Pubkey,
    pub target_slot: u64,
}

#[event]
pub struct TableCancelled {
    pub table: Pubkey,
}

/// A hand, with what it paid: `payout` to each winner (the entry back on a
/// tie), `royalty` to the creator, `fee` to the house.
#[event]
pub struct TableDealt {
    pub table: Pubkey,
    pub round: u16,
    pub seats: [Pubkey; 8],
    pub slot: u64,
    pub slot_hash: [u8; 32],
    pub randomness: [u8; 32],
    pub player_cards: [u8; 3],
    pub banker_cards: [u8; 3],
    pub outcome: Outcome,
    pub pot: u64,
    pub payout: u64,
    pub royalty: u64,
    pub fee: u64,
}

#[event]
pub struct TableClosed {
    pub table: Pubkey,
    pub fee: u64,
}

#[event]
pub struct MatchOpened {
    pub queens_match: Pubkey,
    pub opener: Pubkey,
    pub stake: u64,
    pub fee_bps: u16,
    pub time_tier: u8,
}

/// A second player joined, or an expired slot was pinned again.
#[event]
pub struct MatchJoined {
    pub queens_match: Pubkey,
    pub joiner: Pubkey,
    pub target_slot: u64,
}

#[event]
pub struct MatchDealt {
    pub queens_match: Pubkey,
    pub slot: u64,
    pub slot_hash: [u8; 32],
    pub armies: [u8; 2],
    pub first: u8,
}

#[event]
pub struct MatchEnded {
    pub queens_match: Pubkey,
    pub result: crate::state::MatchResult,
    pub reason: crate::state::EndReason,
    pub plies: u16,
    pub payout: u64,
    pub fee: u64,
}

#[event]
pub struct PokerOpened {
    pub table: Pubkey,
    pub creator: Pubkey,
    pub terms: crate::state::PokerTerms,
    pub fee_bps: u16,
}

/// A player bought chips: sitting down, or adding to their stack.
#[event]
pub struct PokerChipsBought {
    pub table: Pubkey,
    pub player: Pubkey,
    pub seat: u8,
    pub amount: u64,
    pub pot: u64,
}

#[event]
pub struct PokerLeft {
    pub table: Pubkey,
    pub player: Pubkey,
    pub seat: u8,
    pub amount: u64,
}

#[event]
pub struct PokerStarted {
    pub table: Pubkey,
    pub started_at: i64,
}

#[event]
pub struct PokerSettled {
    pub table: Pubkey,
    pub winners: [Pubkey; 3],
    pub payouts: [u64; 3],
    pub royalty: u64,
    pub fee: u64,
}

#[event]
pub struct PokerRefunded {
    pub table: Pubkey,
    pub pot: u64,
}

#[event]
pub struct BlackjackOpened {
    pub table: Pubkey,
    pub creator: Pubkey,
    pub entry: u64,
    pub sides: [u8; 2],
    pub target: u8,
    pub fee_bps: u16,
}

#[event]
pub struct BlackjackJoined {
    pub table: Pubkey,
    pub player: Pubkey,
    pub seat: u8,
    pub pot: u64,
}

#[event]
pub struct BlackjackLeft {
    pub table: Pubkey,
    pub player: Pubkey,
    pub seat: u8,
}

#[event]
pub struct BlackjackStarted {
    pub table: Pubkey,
    pub started_at: i64,
}

/// `payout` is what each player of the winning `side` was paid.
#[event]
pub struct BlackjackSettled {
    pub table: Pubkey,
    pub side: u8,
    pub payout: u64,
    pub royalty: u64,
    pub fee: u64,
}

#[event]
pub struct BlackjackRefunded {
    pub table: Pubkey,
    pub pot: u64,
}
