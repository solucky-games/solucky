import {
  describeError,
  errorReason,
  getProgramErrorCode,
  SOLUCKY_ERROR__DRAW_STILL_POSSIBLE,
  SOLUCKY_ERROR__FEE_TOO_HIGH,
  SOLUCKY_ERROR__INVALID_COUNTRY,
  SOLUCKY_ERROR__INVALID_MAX_NUMBER,
  SOLUCKY_ERROR__INVALID_TICKET_PRICE,
  SOLUCKY_ERROR__NOT_WINNING_TICKET,
  SOLUCKY_ERROR__NUMBER_OUT_OF_RANGE,
  SOLUCKY_ERROR__OVERFLOW,
  SOLUCKY_ERROR__PAUSED,
  SOLUCKY_ERROR__PRICE_CHANGED,
  SOLUCKY_ERROR__RANDOMNESS_UNAVAILABLE,
  SOLUCKY_ERROR__ROUND_ALREADY_DRAWN,
  SOLUCKY_ERROR__ROUND_NOT_CLOSED,
  SOLUCKY_ERROR__ROUND_NOT_DRAWN,
  SOLUCKY_ERROR__ROUND_NOT_OPEN,
  SOLUCKY_ERROR__ROUND_NOT_OVER,
  SOLUCKY_ERROR__ROUND_NOT_SETTLED,
  SOLUCKY_ERROR__TARGET_SLOT_NOT_REACHED,
  SOLUCKY_ERROR__UNAUTHORIZED,
  SOLUCKY_ERROR__WRONG_ROUND,
  SOLUCKY_ERROR__ROUND_FULL,
  SOLUCKY_ERROR__NOTHING_TO_CHECK,
  SOLUCKY_ERROR__BATCH_SEALED,
  SOLUCKY_ERROR__INVALID_GAME,
  SOLUCKY_ERROR__TICKETS_MISMATCH,
  SOLUCKY_ERROR__WRONG_TICKET_ACCOUNT,
  SOLUCKY_ERROR__ALL_TAKEN,
  SOLUCKY_ERROR__NOT_SESSION_KEY,
  SOLUCKY_ERROR__SESSION_EXPIRED,
  SOLUCKY_ERROR__INVALID_SESSION_EXPIRY,
  SOLUCKY_ERROR__NOT_PRUNABLE,
  SOLUCKY_ERROR__PRUNE_TOO_EARLY,
  SOLUCKY_ERROR__INVALID_BET,
  SOLUCKY_ERROR__BET_TOO_LOW,
  SOLUCKY_ERROR__NOT_WINNING_BET,
  SOLUCKY_ERROR__BET_WON,
  SOLUCKY_ERROR__STAKE_TOO_LOW,
  SOLUCKY_ERROR__TABLE_NOT_OPEN,
  SOLUCKY_ERROR__SEAT_TAKEN,
  SOLUCKY_ERROR__TABLE_FULL,
  SOLUCKY_ERROR__POKER_NOT_OPEN,
  SOLUCKY_ERROR__ALREADY_SEATED,
  SOLUCKY_ERROR__TABLE_NOT_JOINED,
  SOLUCKY_ERROR__TABLE_NOT_DEALT,
  SOLUCKY_ERROR__OWN_TABLE,
  SOLUCKY_ERROR__TABLE_CHANGED,
  SOLUCKY_ERROR__TABLE_CLOSE_TOO_EARLY,
  SOLUCKY_ERROR__INVALID_MODE,
  SOLUCKY_ERROR__MATCH_NOT_WAITING,
  SOLUCKY_ERROR__MATCH_EXPIRED,
  SOLUCKY_ERROR__MATCH_STILL_WAITING,
  SOLUCKY_ERROR__MATCH_CHANGED,
  SOLUCKY_ERROR__OWN_MATCH,
  SOLUCKY_ERROR__NOT_INVITED,
  SOLUCKY_ERROR__MATCH_NOT_DEALING,
  SOLUCKY_ERROR__MATCH_NOT_PLAYING,
  SOLUCKY_ERROR__NOT_IN_MATCH,
  SOLUCKY_ERROR__NOT_YOUR_TURN,
  SOLUCKY_ERROR__STALE_MOVE,
  SOLUCKY_ERROR__ILLEGAL_MOVE,
  SOLUCKY_ERROR__OUT_OF_TIME,
  SOLUCKY_ERROR__CLOCK_RUNNING,
  SOLUCKY_ERROR__MATCH_NOT_OVER,
  SOLUCKY_ERROR__MATCH_NOT_SETTLED,
  SOLUCKY_ERROR__MATCH_CLOSE_TOO_EARLY,
  SOLUCKY_ERROR__NOT_ENOUGH_CHIPS,
  SOLUCKY_ERROR__WRONG_PURSE,
  SOLUCKY_ERROR__CASHIER_LOW,
  SOLUCKY_ERROR__CHEST_NOT_ON_SALE,
  SOLUCKY_ERROR__BAD_PRICE,
  SOLUCKY_ERROR__PRICE_STALE,
  SOLUCKY_ERROR__PRICE_UNCERTAIN,
} from '@solucky/client';

/** The program's errors, by code, to their key under `errors.program` in the dictionaries. */
const PROGRAM_ERRORS: Record<number, string> = {
  [SOLUCKY_ERROR__UNAUTHORIZED]: 'unauthorized',
  [SOLUCKY_ERROR__INVALID_TICKET_PRICE]: 'invalidTicketPrice',
  [SOLUCKY_ERROR__FEE_TOO_HIGH]: 'feeTooHigh',
  [SOLUCKY_ERROR__INVALID_MAX_NUMBER]: 'invalidMaxNumber',
  [SOLUCKY_ERROR__PAUSED]: 'paused',
  [SOLUCKY_ERROR__WRONG_ROUND]: 'wrongRound',
  [SOLUCKY_ERROR__NUMBER_OUT_OF_RANGE]: 'numberOutOfRange',
  [SOLUCKY_ERROR__INVALID_COUNTRY]: 'invalidCountry',
  [SOLUCKY_ERROR__ROUND_NOT_OPEN]: 'roundNotOpen',
  [SOLUCKY_ERROR__ROUND_NOT_OVER]: 'roundNotOver',
  [SOLUCKY_ERROR__ROUND_ALREADY_DRAWN]: 'roundAlreadyDrawn',
  [SOLUCKY_ERROR__DRAW_STILL_POSSIBLE]: 'drawStillPossible',
  [SOLUCKY_ERROR__ROUND_NOT_CLOSED]: 'roundNotClosed',
  [SOLUCKY_ERROR__TARGET_SLOT_NOT_REACHED]: 'targetSlotNotReached',
  [SOLUCKY_ERROR__RANDOMNESS_UNAVAILABLE]: 'randomnessUnavailable',
  [SOLUCKY_ERROR__ROUND_NOT_DRAWN]: 'roundNotDrawn',
  [SOLUCKY_ERROR__NOT_WINNING_TICKET]: 'notWinningTicket',
  [SOLUCKY_ERROR__ROUND_NOT_SETTLED]: 'roundNotSettled',
  [SOLUCKY_ERROR__OVERFLOW]: 'overflow',
  [SOLUCKY_ERROR__PRICE_CHANGED]: 'priceChanged',
  [SOLUCKY_ERROR__ROUND_FULL]: 'roundFull',
  [SOLUCKY_ERROR__NOTHING_TO_CHECK]: 'nothingToCheck',
  [SOLUCKY_ERROR__BATCH_SEALED]: 'batchSealed',
  [SOLUCKY_ERROR__INVALID_GAME]: 'invalidGame',
  [SOLUCKY_ERROR__TICKETS_MISMATCH]: 'ticketsMismatch',
  [SOLUCKY_ERROR__WRONG_TICKET_ACCOUNT]: 'wrongTicketAccount',
  [SOLUCKY_ERROR__ALL_TAKEN]: 'allTaken',
  [SOLUCKY_ERROR__NOT_SESSION_KEY]: 'notSessionKey',
  [SOLUCKY_ERROR__SESSION_EXPIRED]: 'sessionExpired',
  [SOLUCKY_ERROR__INVALID_SESSION_EXPIRY]: 'invalidSessionExpiry',
  [SOLUCKY_ERROR__NOT_PRUNABLE]: 'notPrunable',
  [SOLUCKY_ERROR__PRUNE_TOO_EARLY]: 'pruneTooEarly',
  [SOLUCKY_ERROR__INVALID_BET]: 'invalidBet',
  [SOLUCKY_ERROR__BET_TOO_LOW]: 'betTooLow',
  [SOLUCKY_ERROR__NOT_WINNING_BET]: 'notWinningBet',
  [SOLUCKY_ERROR__BET_WON]: 'betWon',
  [SOLUCKY_ERROR__STAKE_TOO_LOW]: 'stakeTooLow',
  [SOLUCKY_ERROR__TABLE_NOT_OPEN]: 'tableNotOpen',
  [SOLUCKY_ERROR__SEAT_TAKEN]: 'seatTaken',
  [SOLUCKY_ERROR__TABLE_FULL]: 'seatTaken',
  [SOLUCKY_ERROR__POKER_NOT_OPEN]: 'tableStarted',
  [SOLUCKY_ERROR__ALREADY_SEATED]: 'alreadySeated',
  [SOLUCKY_ERROR__TABLE_NOT_JOINED]: 'tableNotJoined',
  [SOLUCKY_ERROR__TABLE_NOT_DEALT]: 'tableNotDealt',
  [SOLUCKY_ERROR__OWN_TABLE]: 'ownTable',
  [SOLUCKY_ERROR__TABLE_CHANGED]: 'tableChanged',
  [SOLUCKY_ERROR__TABLE_CLOSE_TOO_EARLY]: 'tableCloseTooEarly',
  [SOLUCKY_ERROR__INVALID_MODE]: 'invalidMode',
  [SOLUCKY_ERROR__MATCH_NOT_WAITING]: 'matchNotWaiting',
  [SOLUCKY_ERROR__MATCH_EXPIRED]: 'matchExpired',
  [SOLUCKY_ERROR__MATCH_STILL_WAITING]: 'matchStillWaiting',
  [SOLUCKY_ERROR__MATCH_CHANGED]: 'matchChanged',
  [SOLUCKY_ERROR__OWN_MATCH]: 'ownMatch',
  [SOLUCKY_ERROR__NOT_INVITED]: 'notInvited',
  [SOLUCKY_ERROR__MATCH_NOT_DEALING]: 'matchNotDealing',
  [SOLUCKY_ERROR__MATCH_NOT_PLAYING]: 'matchNotPlaying',
  [SOLUCKY_ERROR__NOT_IN_MATCH]: 'notInMatch',
  [SOLUCKY_ERROR__NOT_YOUR_TURN]: 'notYourTurn',
  [SOLUCKY_ERROR__STALE_MOVE]: 'staleMove',
  [SOLUCKY_ERROR__ILLEGAL_MOVE]: 'illegalMove',
  [SOLUCKY_ERROR__OUT_OF_TIME]: 'outOfTime',
  [SOLUCKY_ERROR__CLOCK_RUNNING]: 'clockRunning',
  [SOLUCKY_ERROR__MATCH_NOT_OVER]: 'matchNotOver',
  [SOLUCKY_ERROR__MATCH_NOT_SETTLED]: 'matchNotSettled',
  [SOLUCKY_ERROR__MATCH_CLOSE_TOO_EARLY]: 'matchCloseTooEarly',
  [SOLUCKY_ERROR__NOT_ENOUGH_CHIPS]: 'notEnoughChips',
  [SOLUCKY_ERROR__WRONG_PURSE]: 'wrongPurse',
  [SOLUCKY_ERROR__CASHIER_LOW]: 'cashierLow',
  [SOLUCKY_ERROR__CHEST_NOT_ON_SALE]: 'chestNotOnSale',
  [SOLUCKY_ERROR__BAD_PRICE]: 'badPrice',
  [SOLUCKY_ERROR__PRICE_STALE]: 'priceStale',
  [SOLUCKY_ERROR__PRICE_UNCERTAIN]: 'priceUncertain',
};

/** vue-i18n's `t`, or anything that turns a dictionary key into text. */
export type Translate = (key: string, named?: Record<string, unknown>) => string;

/** True when the wallet reported that the user closed or declined the prompt. */
export function isUserRejection(error: unknown): boolean {
  if (getProgramErrorCode(error) !== null) return false;
  const message = error instanceof Error ? error.message : String(error);
  return (
    /user rejected|rejected the request|denied|cancell?ed/i.test(message) || (error as { code?: number })?.code === 4001
  );
}

/**
 * Turns a wallet, RPC or program error into one sentence for a toast, in the
 * page's language when given its `t`, in English otherwise. `cluster` names
 * the app's network (Devnet…) for advice about the wallet's own network.
 */
export function friendlyError(error: unknown, t?: Translate, cluster?: { label: string; mainnet: boolean }): string {
  if (!t) return isUserRejection(error) ? 'You cancelled the request in your wallet.' : describeError(error);
  if (isUserRejection(error)) return t('errors.rejected');
  const reason = errorReason(error);
  switch (reason.kind) {
    case 'program': {
      const key = PROGRAM_ERRORS[reason.code];
      return key ? t(`errors.program.${key}`) : describeError(error);
    }
    case 'number-taken':
      return t('errors.taken');
    case 'insufficient-funds':
      return t('errors.funds');
    case 'no-sol':
      return t('errors.noSol');
    case 'wrong-cluster':
      return t('errors.wrongCluster', { network: cluster?.label ?? 'Mainnet' });
    case 'not-set-up':
      return t('errors.notSetUp');
    case 'outdated':
      return t('errors.outdated');
    case 'expired':
      return t('errors.expired');
    case 'wallet-failed':
      // Off mainnet, wallets fail most often because their own network setting differs.
      return cluster && !cluster.mainnet
        ? `${t('errors.walletFailed')} ${t('errors.walletNetwork', { network: cluster.label })}`
        : t('errors.walletFailed');
    case 'rate-limited':
      return t('errors.rateLimited');
    case 'rpc-http':
      return t('errors.rpcHttp', { status: reason.status });
    case 'other':
      // Wallet and RPC messages come as they are, in their own words.
      return reason.message || t('errors.unknown');
  }
}
