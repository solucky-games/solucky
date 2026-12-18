use anchor_lang::prelude::*;

#[constant]
pub const CONFIG_SEED: &[u8] = b"config";

#[constant]
pub const GAME_SEED: &[u8] = b"game";

#[constant]
pub const ROUND_SEED: &[u8] = b"round";

#[constant]
pub const TICKET_SEED: &[u8] = b"ticket";

/// The house's cashier (`Cashier`): sells and buys back chips, and fronts
/// the games' rent.
#[constant]
pub const CASHIER_SEED: &[u8] = b"cashier";

/// A player's chips (`Purse`): this seed and the owner's address.
#[constant]
pub const PURSE_SEED: &[u8] = b"purse";

/// What a chip is worth: 100 chips to the US dollar.
#[constant]
pub const CHIPS_PER_USD: u64 = 100;

/// The chests the cashier sells: each gives `CHEST_CHIPS[i]` chips for the
/// dollar price of `CHEST_CASH[i]` chips. That many are chips; the rest, the
/// discount, are bonus chips, which play the house games and are never sold.
/// The 50,000 and 500,000 chests came after the first seven, as 7 and 8, so
/// the ids already sold keep their chests.
pub const CHEST_CHIPS: [u64; 9] = [
    10, 100, 1_000, 10_000, 100_000, 1_000_000, 10_000_000, 50_000, 500_000,
];
pub const CHEST_CASH: [u64; 9] = [
    10, 100, 900, 8_000, 70_000, 600_000, 5_000_000, 37_500, 325_000,
];

/// The chests on sale when the cashier opens: every one but the 10,000,000
/// (6), which the authority puts on sale now and then.
#[constant]
pub const DEFAULT_CHESTS: u16 = 0b1_1011_1111;

/// What the cashier keeps when it buys chips back: 10%.
#[constant]
pub const SELL_FEE_BPS: u16 = 1_000;

/// Pyth's SOL/USD price: its `PriceUpdateV2` account, the same address on
/// Mainnet and Devnet (the sponsored feed, shard 0), the program that writes
/// it and the feed's id.
pub const SOL_USD_PRICE: Pubkey = pubkey!("7UVimffxr9ow1uXYxsr4LHAcV58mLzhmwaeKvJ1pjLiE");
pub const PYTH_RECEIVER: Pubkey = pubkey!("rec5EKMGg6MxZYaMdyBfgwp4d5rB9T1VQH5pJv5LtFJ");
pub const SOL_USD_FEED_ID: [u8; 32] = [
    0xef, 0x0d, 0x8b, 0x6f, 0xda, 0x2c, 0xeb, 0xa4, 0x1d, 0xa1, 0x5d, 0x40, 0x95, 0xd1, 0xda, 0x39,
    0x2a, 0x0d, 0x2f, 0x8e, 0xd0, 0xc6, 0xc7, 0xbc, 0x0f, 0x4c, 0xfa, 0xc8, 0xc2, 0x80, 0xb5, 0x6d,
];

/// The oldest price the cashier trades at, in seconds.
#[constant]
pub const PRICE_MAX_AGE_SECONDS: i64 = 120;

/// The widest price the cashier trades at: its confidence at most 2% of it.
#[constant]
pub const PRICE_MAX_CONF_BPS: u16 = 200;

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

/// Pockets on the roulette's wheel.
pub const POCKETS: usize = ROULETTE_MAX_NUMBER as usize + 1;

/// Share of every roulette bet that feeds the jackpot (the roulette game's
/// carry): 1%. It comes out of the house's edge, `Game.fee_bps`.
#[constant]
pub const JACKPOT_BPS: u16 = 100;

/// One roulette spin in this many hits the jackpot; it pays when the spin
/// has winning bets, and otherwise keeps growing.
#[constant]
pub const JACKPOT_ODDS: u64 = 1_440;

/// Share of the jackpot a hit pays its spin's winning bets: 90%. The rest
/// seeds the next one.
#[constant]
pub const JACKPOT_SHARE_BPS: u16 = 9_000;

/// The most the roulette's bank may owe at once (the worst case of rounds
/// not drawn yet, and the wins not paid yet): all of its chips, so it can
/// always pay, though one big win can empty it.
#[constant]
pub const BANK_RISK_BPS: u16 = 10_000;

#[constant]
pub const BANK_SEED: &[u8] = b"bank";

/// Most entries in one `place_bets`.
#[constant]
pub const MAX_BET_ENTRIES: u8 = 16;

#[constant]
pub const BET_SEED: &[u8] = b"bet";

/// A settled roulette round stays on-chain this long after it ends; then
/// `prune_round` can close it and return its rent to the cashier. Tables
/// and matches close this long after they end, too.
#[constant]
pub const PRUNE_DELAY_SECONDS: i64 = 3_600;

/// Share of the pot paid to the winner: 80%. The house fee comes out of the
/// other 20%, and what is left carries over to the game's next round.
#[constant]
pub const WINNER_SHARE_BPS: u16 = 8_000;

/// Lowest price of a ticket, a bet or an entry: 10 chips, the smallest chip.
#[constant]
pub const MIN_TICKET_PRICE: u64 = 10;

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

/// Longest a purse's delegate can play: 30 days. Its owner can end it at any
/// time before.
#[constant]
pub const MAX_SESSION_SECONDS: i64 = 30 * DAY_SECONDS;

pub const BPS_DENOMINATOR: u128 = 10_000;

/// ISO 3166-1 alpha-2 placeholder for players who keep their country private.
pub const NO_COUNTRY: [u8; 2] = [0, 0];

pub const SLOT_HASHES_ID: Pubkey = pubkey!("SysvarS1otHashes111111111111111111111111111");

/// Baccarat, one side against the other: a game only so `set_game` can set
/// its minimum entry (the game's `ticket_price`) and its fee. Its hands are
/// played at `Table` accounts, never rounds.
#[constant]
pub const BACCARAT: u8 = 4;

#[constant]
pub const TABLE_SEED: &[u8] = b"table";

/// The most seats a side of a baccarat table has.
#[constant]
pub const TABLE_MAX_SIDE: u8 = 4;

/// The share of every pot that goes to the table's creator.
#[constant]
pub const TABLE_ROYALTY_BPS: u16 = 1_000;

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
/// of 100 chips, 100, 500 and 2,000 chips.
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

/// Poker, a tournament table of Texas Hold'em: a game only so `set_game` can
/// set its lowest buy-in (the game's `ticket_price`) and its fee. Its tables
/// are `PokerTable` accounts, never rounds. The cards are dealt off-chain,
/// since nothing here can keep one hidden: the table counts the buy-ins and
/// pays the places the dealer's key reports. A table chip is a chip.
#[constant]
pub const POKER: u8 = 6;

#[constant]
pub const POKER_SEED: &[u8] = b"poker";

#[constant]
pub const DEALER_SEED: &[u8] = b"dealer";

#[constant]
pub const POKER_MAX_SEATS: u8 = 9;

/// The most a table's creator takes of the chips sold: 30%.
#[constant]
pub const MAX_ROYALTY_BPS: u16 = 3_000;

/// The longest late entry: six hours after the first hand.
#[constant]
pub const POKER_MAX_LATE_SECONDS: u32 = 21_600;

/// A table not settled this long after it opened, or after its first hand,
/// can be refunded by anyone: every buy-in back, in full.
#[constant]
pub const POKER_LIFE_SECONDS: i64 = DAY_SECONDS;

/// A place nobody takes, in `settle_poker_table`.
#[constant]
pub const NO_SEAT: u8 = 255;

/// Blackjack between two sides of 1 to 3 players, with no dealer's hand: a
/// game only so `set_game` can set its lowest entry (the game's
/// `ticket_price`) and the house's fee. Its tables are `BlackjackTable`
/// accounts. The cards are dealt off-chain, as poker's are: the table counts
/// the entries and pays the side the dealer's key reports.
#[constant]
pub const BLACKJACK: u8 = 7;

#[constant]
pub const BLACKJACK_SEED: &[u8] = b"blackjack";

/// The most players on one side of a blackjack table.
#[constant]
pub const BLACKJACK_MAX_SIDE: u8 = 3;

/// The table creator's share of its pot: 10%.
#[constant]
pub const BLACKJACK_CREATOR_BPS: u16 = 1_000;

/// The hands a side must win to take the table: its creator picks one.
#[constant]
pub const BLACKJACK_TARGETS: [u8; 3] = [1, 3, 5];

/// A table not settled this long after it opened, or after its first hand,
/// can be refunded by anyone: every entry back, in full.
#[constant]
pub const BLACKJACK_LIFE_SECONDS: i64 = HOUR_SECONDS;
