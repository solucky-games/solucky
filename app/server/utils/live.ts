/**
 * The live table: who is on the play page right now. Presence only, never
 * game state: tickets, pots and draws come from the chain, where nobody can
 * fake them. A connection is anonymous (a random id), shows an optional
 * country flag, and can say "picking a number" while its keypad is in use,
 * or "just bet" in a game after its purchase confirmed: a nudge for the
 * others to read that game's round from the chain now rather than at their
 * next poll. It carries no number, and a fake one only costs a reload.
 *
 * It is also where the whole site hears what happens, as toasts: players
 * signing up and in (with a profile, server/utils/profile.ts), bets the
 * server read on-chain itself, so nobody can fake one, and wins the crank
 * just paid.
 *
 * Pure helpers here, so they can be tested without a socket; the handler is
 * in server/routes/_live.ts.
 */

import type { Who } from '../../app/utils/profile';
import { parseProof, type Proof } from './profile';

/** Everyone on the site is subscribed to this topic. */
export const LIVE_TOPIC = 'table';

/** Anything longer is not one of our messages. */
export const MAX_MESSAGE_LENGTH = 1000;

/** The most numbers one bet message names: a batch purchase's chunk. */
export const MAX_BET_NUMBERS = 20;

/** Messages a client may send. */
export type ClientMessage =
  /**
   * Hello, and every 20 s a heartbeat. `fresh` on the first one of a
   * connection and once more after signing in, with the sign-in `proof`.
   */
  | { t: 'hi'; cc: string | null; fresh: boolean; proof?: Proof }
  /** The keypad is (or stopped being) in use. */
  | { t: 'pick'; on: boolean }
  /**
   * Tickets were just bought in game `g` (a `GameKind`). With the round's
   * period `p` and the numbers `n`, the server reads them on-chain and tells
   * everyone who bet.
   */
  | { t: 'bet'; g: number; p?: number; n?: number[] };

/** The game kinds a bet nudge can name (`GameKind`: 0 daily, 1 hourly, 2 guess, 3 roulette). */
const GAMES = 4;

export interface LivePeer {
  id: string;
  cc: string | null;
  pick: boolean;
}

/** Messages the server sends. `online` counts every open connection, this one included. */
export type ServerMessage =
  | { t: 'hello'; id: string; online: number; peers: LivePeer[] }
  | { t: 'join'; id: string; cc: string | null; online: number }
  | { t: 'leave'; id: string; online: number }
  | { t: 'peer'; id: string; cc: string | null }
  | { t: 'pick'; id: string; on: boolean }
  | { t: 'bet'; id: string; g: number }
  /** A player with a profile signed in: a join, by name. */
  | { t: 'login'; id: string; cc: string | null; online: number; who: Who }
  /** A new player made their profile. */
  | { t: 'signup'; who: Who }
  /** Tickets confirmed on-chain: game, numbers, the pot after them (lamports) and the round's ticket count. */
  | { t: 'play'; who: Who; g: number; n: number[]; pot: string; count: number }
  /** A prize was just paid (lamports). */
  | { t: 'win'; who: Who; g: number; number: number; payout: string };

/** An ISO 3166 alpha-2 code, as the flag picker uses. Cloudflare's XX (unknown) and T1 (Tor) are not countries. */
export function validCountry(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const code = value.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) && code !== 'XX' && code !== 'T1' ? code : null;
}

const isWhole = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

/** A bet's numbers: 1 to 20 distinct whole numbers, or undefined. */
function betNumbers(value: unknown): number[] | undefined {
  if (!Array.isArray(value) || !value.length || value.length > MAX_BET_NUMBERS || !value.every(isWhole))
    return undefined;
  return new Set(value).size === value.length ? value : undefined;
}

/** Parses a client message, or returns null for anything malformed, oversized or unknown. */
export function parseClientMessage(raw: string): ClientMessage | null {
  if (raw.length > MAX_MESSAGE_LENGTH) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object') return null;
  const message = data as Record<string, unknown>;
  if (message.t === 'hi') {
    const proof = parseProof(message.proof) ?? undefined;
    return { t: 'hi', cc: validCountry(message.cc), fresh: message.fresh === true, ...(proof && { proof }) };
  }
  if (message.t === 'pick' && typeof message.on === 'boolean') return { t: 'pick', on: message.on };
  if (
    message.t === 'bet' &&
    Number.isInteger(message.g) &&
    (message.g as number) >= 0 &&
    (message.g as number) < GAMES
  ) {
    const numbers = isWhole(message.p) ? betNumbers(message.n) : undefined;
    return { t: 'bet', g: message.g as number, ...(numbers && { p: message.p as number, n: numbers }) };
  }
  return null;
}

/**
 * A token bucket per connection: `burst` messages at once, refilled at
 * `perSecond`. Returns false when the connection is over its budget, and the
 * message should be dropped.
 */
export function allow(bucket: { tokens: number; at: number }, now: number, burst = 6, perSecond = 0.5): boolean {
  bucket.tokens = Math.min(burst, bucket.tokens + ((now - bucket.at) / 1000) * perSecond);
  bucket.at = now;
  if (bucket.tokens < 1) return false;
  bucket.tokens -= 1;
  return true;
}
