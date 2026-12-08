/**
 * Settling rounds from the operator scripts: the shared logic in
 * `@solucky/client` (settle.ts), signed by the operator keypair, with each
 * draw reported to the app for the draw notifications.
 */
import {
  closeTickets as closeSettledTickets,
  openRoulette as open,
  pruneRounds as prune,
  settleRounds as settle,
  settleMatches as settleQueens,
  settleBlackjackTables as settleBlackjack,
  settlePokerTables as settlePoker,
  settleTables as settleBaccarat,
} from '@solucky/client';

import { log, PROGRAM_ADDRESS, reportDraw, type SoluckyClient } from './lib';

export { isDue, needsWork } from '@solucky/client';

/**
 * One pass over every round that can move, one step each. Returns how many
 * rounds were due at the start of the pass (0 means everything is settled
 * and every guess checked).
 */
export function settleRounds(client: SoluckyClient): Promise<number> {
  return settle(client, { programAddress: PROGRAM_ADDRESS, log, onDraw: reportDraw });
}

/** Opens the roulette's round for the minute if nobody bet yet, so every minute spins. */
export function openRoulette(client: SoluckyClient): Promise<number> {
  return open(client, { programAddress: PROGRAM_ADDRESS, log });
}

/** Closes the tickets of the settled rounds; their rent goes back to the cashier. */
export function closeTickets(client: SoluckyClient): Promise<number> {
  return closeSettledTickets(client, { programAddress: PROGRAM_ADDRESS, log });
}

/** Prunes the roulette rounds settled over an hour ago; their rent goes back to the cashier. */
export function pruneRounds(client: SoluckyClient): Promise<number> {
  return prune(client, { programAddress: PROGRAM_ADDRESS, log });
}

/** Deals the baccarat tables whose slot passed, and closes those dealt an hour ago. */
export function settleTables(client: SoluckyClient): Promise<number> {
  return settleBaccarat(client, { programAddress: PROGRAM_ADDRESS, log });
}

/** Queens: sends back, deals, ends on time, pays and closes the matches that wait for it. */
export function settleMatches(client: SoluckyClient): Promise<number> {
  return settleQueens(client, { programAddress: PROGRAM_ADDRESS, log });
}

/** Poker: refunds the tables nobody settled in a day and closes the ones paid an hour ago. */
export function settlePokerTables(client: SoluckyClient): Promise<number> {
  return settlePoker(client, { programAddress: PROGRAM_ADDRESS, log });
}

/** Blackjack: refunds the tables nobody settled in an hour and closes the ones paid an hour ago. */
export function settleBlackjackTables(client: SoluckyClient): Promise<number> {
  return settleBlackjack(client, { programAddress: PROGRAM_ADDRESS, log });
}
