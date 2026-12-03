use anchor_lang::prelude::*;

#[constant]
pub const CONFIG_SEED: &[u8] = b"config";

#[constant]
pub const GAME_SEED: &[u8] = b"game";

#[constant]
pub const ROUND_SEED: &[u8] = b"round";

#[constant]
pub const TICKET_SEED: &[u8] = b"ticket";

#[constant]
pub const SESSION_SEED: &[u8] = b"session";

/// A username's account: this seed and the name, lowercase on-chain, so a
/// name is claimed once whatever case the player shows it in.
#[constant]
pub const USERNAME_SEED: &[u8] = b"username";

/// A username is 3 to 15 lowercase letters, digits or underscores.
#[constant]
pub const MIN_USERNAME_LEN: u8 = 3;
#[constant]
pub const MAX_USERNAME_LEN: u8 = 15;

/// Daily lottery: round `d` is open from `d * 86_400` to `(d + 1) * 86_400`
/// seconds after the Unix epoch.
#[constant]
pub const DAILY: u8 = 0;

/// Hourly lottery: round `h` is open from `h * 3_600` to `(h + 1) * 3_600`.
#[constant]
pub const HOURLY: u8 = 1;

/// Guess the number: rounds are numbered from 0 and stay open until a guess
/// finds the number.
#[constant]
pub const GUESS: u8 = 2;

/// Roulette: round `m` is open from `m * 60` to `(m + 1) * 60`. Its numbers
/// sit around a wheel, so the distance to the drawn number wraps.
#[constant]
pub const ROULETTE: u8 = 3;

#[constant]
pub const DAY_SECONDS: i64 = 86_400;

#[constant]
pub const HOUR_SECONDS: i64 = 3_600;

#[constant]
pub const MINUTE_SECONDS: i64 = 60;

/// Highest number on the roulette's wheel: its pockets are 0 to 99, whatever
/// the config's `max_number`.
#[constant]
pub const ROULETTE_MAX_NUMBER: u32 = 99;

/// Share of the roulette's jackpot (its game's carry) that joins each round
/// drawn: 30%. The rest stays for the next rounds.
#[constant]
pub const JACKPOT_SHARE_BPS: u16 = 3_000;

/// A settled roulette round stays on-chain this long after it ends; then
/// `prune_round` can close it and return its rent to the jackpot.
#[constant]
pub const PRUNE_DELAY_SECONDS: i64 = 3_600;

/// Share of the pot paid to the winner: 80%. The house fee comes out of the
/// other 20%, and what is left carries over to the game's next round.
#[constant]
pub const WINNER_SHARE_BPS: u16 = 8_000;

/// Lowest ticket price: 0.002 SOL. The winner's 80% of the smallest pot is
/// then above the rent-exempt minimum of an empty wallet, so it can always be
/// paid.
#[constant]
pub const MIN_TICKET_PRICE: u64 = 2_000_000;

/// Highest house fee the authority can ever set: 20%, the part of the pot
/// that does not go to the winner.
#[constant]
pub const MAX_FEE_BPS: u16 = 2_000;

/// Most tickets in one lottery round. Each one adds 4 bytes to the round's
/// sorted list of numbers.
// ponytail: keeps a buy near 100K CU at the cap; raise with measured CU.
#[constant]
pub const MAX_LOTTERY_TICKETS: u32 = 1_000_000;

/// Slots between closing a round and the slot whose hash seeds its draw.
/// Nobody knows that hash when the round closes.
#[constant]
pub const DRAW_DELAY_SLOTS: u64 = 8;

/// The SlotHashes sysvar only remembers the last 512 produced slots, so a
/// pinned slot can be drawn for about this many slots. `close_round` only
/// pins a new slot once SlotHashes proves the old one is out of reach.
#[constant]
pub const DRAW_WINDOW_SLOTS: u64 = 500;

/// Longest a quick-buy session can last: 30 days. Its owner can end it at
/// any time before.
#[constant]
pub const MAX_SESSION_SECONDS: i64 = 30 * DAY_SECONDS;

pub const BPS_DENOMINATOR: u128 = 10_000;

/// ISO 3166-1 alpha-2 placeholder for players who keep their country private.
pub const NO_COUNTRY: [u8; 2] = [0, 0];

pub const SLOT_HASHES_ID: Pubkey = pubkey!("SysvarS1otHashes111111111111111111111111111");

/// Baccarat, one player against another: a game only so `set_game` can set
/// its minimum stake (the game's `ticket_price`) and its fee. Its hands are
/// `Table` accounts, never rounds.
#[constant]
pub const BACCARAT: u8 = 4;

#[constant]
pub const TABLE_SEED: &[u8] = b"table";

/// The casino's commission on a Banker win: 5% of the stake it won, on top
/// of the game's fee.
#[constant]
pub const BANKER_COMMISSION_BPS: u16 = 500;

/// A hand's empty third card.
#[constant]
pub const NO_CARD: u8 = 255;

/// Queens, one player against another on a chessboard: a game only so
/// `set_game` can set its entry (the game's `ticket_price`, which the stake
/// tiers multiply) and its fee. Its games are `Match` accounts, never rounds.
#[constant]
pub const QUEENS: u8 = 5;

#[constant]
pub const MATCH_SEED: &[u8] = b"match";

/// A match's stake, by tier, as a multiple of the game's entry: with an entry
/// of 0.1 SOL, 0.1, 0.5 and 2 SOL.
pub const QUEENS_STAKES: [u64; 3] = [1, 5, 20];

/// Each seat's time for the whole match, by tier, in slots of 400 ms: one,
/// three and five minutes. Slots, because the cluster's clock only counts
/// whole seconds.
pub const QUEENS_CLOCKS: [u64; 3] = [150, 450, 750];

/// Slots of each move that are not charged to the clock: the time a move
/// takes to land, which no player controls.
#[constant]
pub const QUEENS_GRACE_SLOTS: u64 = 2;

/// Slots between the deal and the start of the first clock (10 seconds), to
/// read the board.
#[constant]
pub const QUEENS_START_SLOTS: u64 = 25;

/// A waiting match can be joined for this many slots (90 seconds) after its
/// opener last showed up; then anyone can send the stake back.
#[constant]
pub const QUEENS_WAIT_SLOTS: u64 = 225;

/// A match that reaches this many moves is a draw.
#[constant]
pub const QUEENS_MAX_PLIES: u16 = 600;
