use anchor_lang::prelude::*;

#[error_code]
pub enum SoluckyError {
    #[msg("Only the authority can do this")]
    Unauthorized,
    #[msg("The price must be at least 10 chips")]
    InvalidTicketPrice,
    #[msg("The fee is above the 20% cap")]
    FeeTooHigh,
    #[msg("The highest number must be greater than zero")]
    InvalidMaxNumber,
    #[msg("New rounds are paused")]
    Paused,
    #[msg("Tickets can only be bought for the round on sale")]
    WrongRound,
    #[msg("The number is out of range")]
    NumberOutOfRange,
    #[msg("The country must be an uppercase ISO 3166-1 alpha-2 code")]
    InvalidCountry,
    #[msg("The round is not open")]
    RoundNotOpen,
    #[msg("The round has not ended yet")]
    RoundNotOver,
    #[msg("The round was already drawn")]
    RoundAlreadyDrawn,
    #[msg("The pinned slot can still be drawn")]
    DrawStillPossible,
    #[msg("The round is not closed")]
    RoundNotClosed,
    #[msg("The pinned slot has not been reached yet")]
    TargetSlotNotReached,
    #[msg("The pinned slot's hash is not readable yet; try again shortly, or close the round again once it expired")]
    RandomnessUnavailable,
    #[msg("The round has not been drawn")]
    RoundNotDrawn,
    #[msg("This is not the winning ticket")]
    NotWinningTicket,
    #[msg("The round has not been settled")]
    RoundNotSettled,
    #[msg("Arithmetic overflow")]
    Overflow,
    #[msg("The ticket price is higher than the price you accepted")]
    PriceChanged,
    #[msg("This round has sold all the tickets it can hold")]
    RoundFull,
    #[msg("There are no new guesses to check")]
    NothingToCheck,
    #[msg("The latest guesses are being checked; try again in a few seconds")]
    BatchSealed,
    #[msg("Unknown game")]
    InvalidGame,
    #[msg("Give one ticket account for each number, and at least one number")]
    TicketsMismatch,
    #[msg("A ticket account does not match its number")]
    WrongTicketAccount,
    #[msg("Every number was already taken")]
    AllTaken,
    #[msg("This key cannot play these chips")]
    NotSessionKey,
    #[msg("This browser's key has expired: approve it again")]
    SessionExpired,
    #[msg("A browser key can be approved for 30 days at most")]
    InvalidSessionExpiry,
    #[msg("Only roulette rounds can be pruned")]
    NotPrunable,
    #[msg("A round stays on-chain for an hour after it ends")]
    PruneTooEarly,
    #[msg("The entry is below the game's minimum")]
    StakeTooLow,
    #[msg("The table is not open")]
    TableNotOpen,
    #[msg("The table is not waiting for its deal")]
    TableNotJoined,
    #[msg("The table has not been dealt")]
    TableNotDealt,
    #[msg("You cannot join your own table")]
    OwnTable,
    #[msg("The table changed: its entry or fee is not the one you accepted")]
    TableChanged,
    #[msg("A table stays on-chain for an hour after its deal")]
    TableCloseTooEarly,
    #[msg("Unknown stake or clock")]
    InvalidMode,
    #[msg("The match is not waiting for a player")]
    MatchNotWaiting,
    #[msg("Nobody kept this match waiting; its stake goes back to its opener")]
    MatchExpired,
    #[msg("The match is still waiting for a player")]
    MatchStillWaiting,
    #[msg("The match changed: its stake, fee or clock is not the one you accepted")]
    MatchChanged,
    #[msg("You cannot play against yourself")]
    OwnMatch,
    #[msg("This match is kept for another player")]
    NotInvited,
    #[msg("The match is not waiting for its deal")]
    MatchNotDealing,
    #[msg("The match is not being played")]
    MatchNotPlaying,
    #[msg("This key does not play in this match")]
    NotInMatch,
    #[msg("It is not your turn")]
    NotYourTurn,
    #[msg("The board has moved on since this was sent")]
    StaleMove,
    #[msg("That move is not allowed")]
    IllegalMove,
    #[msg("Your clock ran out")]
    OutOfTime,
    #[msg("The clock has not run out")]
    ClockRunning,
    #[msg("The match is not over")]
    MatchNotOver,
    #[msg("The match has not been paid")]
    MatchNotSettled,
    #[msg("A match stays on-chain for an hour after it ends")]
    MatchCloseTooEarly,
    #[msg("A username is 3 to 15 lowercase letters, digits or underscores")]
    InvalidUsername,
    #[msg("A bet needs numbers from 0 to 99 and a stake on each")]
    InvalidBet,
    #[msg("The bet is below the table's minimum")]
    BetTooLow,
    #[msg("This is not a winning bet")]
    NotWinningBet,
    #[msg("This bet won: claim it instead")]
    BetWon,
    #[msg("These table terms are not allowed")]
    InvalidTerms,
    #[msg("The table changed: its terms are not the ones you accepted")]
    PokerChanged,
    #[msg("The table no longer sells chips")]
    PokerBuyClosed,
    #[msg("The buy-in is outside the table's range")]
    InvalidBuyIn,
    #[msg("That seat is taken")]
    SeatTaken,
    #[msg("You already sit at this table")]
    AlreadySeated,
    #[msg("You do not sit at this table")]
    NotSeated,
    #[msg("The table has not started: it is still open")]
    PokerNotPlaying,
    #[msg("The table has started")]
    PokerNotOpen,
    #[msg("A table needs two players to start")]
    PokerNeedsPlayers,
    #[msg("Players sit at this table: they leave first")]
    PokerNotEmpty,
    #[msg("Only the dealer's key reports a table")]
    NotDealer,
    #[msg("The places must be the table's paid places, each a different seated player")]
    InvalidPlaces,
    #[msg("The table can still be settled: refunds open a day after it started")]
    PokerRefundTooEarly,
    #[msg("The table is not over")]
    PokerNotOver,
    #[msg("A table stays on-chain for an hour after it is paid")]
    PokerCloseTooEarly,
    #[msg("A blackjack table starts once every seat is taken")]
    BlackjackNotFull,
    #[msg("The table can still be settled: refunds open an hour after it started")]
    BlackjackRefundTooEarly,
    #[msg("That side of the table has no free seat")]
    TableFull,
    #[msg("Each side needs a player before the deal")]
    TableNotReady,
    #[msg("The accounts must be the table's seated players, in seat order")]
    WrongSeats,
    #[msg("Not enough chips")]
    NotEnoughChips,
    #[msg("A chip account does not belong to its player")]
    WrongPurse,
    #[msg("The cashier cannot pay this right now")]
    CashierLow,
    #[msg("That chest is not on sale")]
    ChestNotOnSale,
    #[msg("This is not Pyth's SOL/USD price")]
    BadPrice,
    #[msg("The SOL price is too old: try again in a few seconds")]
    PriceStale,
    #[msg("The SOL price is too uncertain right now: try again shortly")]
    PriceUncertain,
    #[msg("The bank cannot cover these bets right now: bet less")]
    BankLimit,
    #[msg("The roulette's bank is missing")]
    WrongBank,
    #[msg("The bank needs these chips for the bets it holds")]
    BankHeld,
}
