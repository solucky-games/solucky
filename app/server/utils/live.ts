/**
 * The live table: who is on the play page right now. Presence only, never
 * game state: tickets, pots and draws come from the chain, where nobody can
 * fake them. A connection is anonymous (a random id), shows an optional
 * country flag, and can say "picking a number" while its keypad is in use,
 * or "just bet" in a game after its purchase confirmed: a nudge for the
 * others to read that game's round from the chain now rather than at their
 * next poll. It carries no number, and a fake one only costs a reload.
 *
 * Blackjack's tables play over it too (server/utils/blackjack.ts): there
 * the server deals, so each player only hears their own table. So do
 * poker's (server/utils/pokerRoom.ts), with spectators and a chat.
 *
 * It is also where the whole site hears what happens, as toasts: players
 * signing up and in (with a profile, server/utils/profile.ts), bets the
 * server read on-chain itself, so nobody can fake one, and wins the crank
 * just paid.
 *
 * Pure helpers here, so they can be tested without a socket; the handler is
 * in server/routes/_live.ts.
 */

import type { BlackjackView } from '../../app/utils/blackjack';
import {
  POKER_CHAT_LENGTH,
  type PokerChat,
  type PokerHand,
  type PokerMove,
  type PokerNews,
  type PokerSummary,
  type PokerView,
} from '../../app/utils/poker';
import type { Who } from '../../app/utils/profile';
import type { BlackjackMove } from './blackjack';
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
  | { t: 'bet'; g: number; p?: number; n?: number[] }
  /** Blackjack: sit down (with the sign-in `proof`, to show up by name), leave, or a move at the table. */
  | { t: 'bj'; a: 'join'; proof?: Proof }
  /** A hit names the cards `n` the player held when they pressed it. */
  | { t: 'bj'; a: 'hit'; n: number }
  | { t: 'bj'; a: 'leave' | Exclude<BlackjackMove, 'hit'> }
  /** Queens: the match at address `m` just changed on-chain (a seat taken, a move, its end). */
  | { t: 'qm'; m: string }
  /** Poker: follow the list of tables. */
  | { t: 'pk'; a: 'lobby' }
  /** Poker: open the table at address `m`, as the wallet of the sign-in `proof` or as a spectator; or close it. */
  | { t: 'pk'; a: 'watch'; m: string; proof?: Proof }
  | { t: 'pk'; a: 'unwatch' }
  /** Poker: the table at `m` just changed on-chain (opened, chips bought, a seat left): the server reads it. */
  | { t: 'pk'; a: 'sync'; m: string }
  /** Poker: a move at the table being watched, or a line in its viewers' (`v`) or players' (`p`) chat. */
  | { t: 'pk'; a: 'act'; move: PokerMove }
  | { t: 'pk'; a: 'say'; c: 'v' | 'p'; s: string };

const BLACKJACK_ACTIONS: readonly unknown[] = ['join', 'leave', 'hit', 'stand', 'again', 'late'];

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
  | { t: 'win'; who: Who; g: number; number: number; payout: string }
  /** Your blackjack table as you see it, or null for none. */
  | { t: 'bj'; v: BlackjackView | null }
  /**
   * A Queens match changed: whoever has it open reads it from the chain now.
   * A nudge like `bet`, with no move in it, so a fake one costs a read.
   */
  // ponytail: every match's nudges go to the whole site; give matches their own topics when there are many at once.
  | { t: 'qm'; m: string }
  /** Poker: the list of tables. */
  | { t: 'pk'; l: PokerSummary[] }
  /** Poker: the table `id` as you see it (null: there is none), lines of its chat (`all`: the whole of it), or its news. */
  | { t: 'pk'; id: string; v: PokerView | null }
  | { t: 'pk'; id: string; c: PokerChat[]; all?: boolean }
  | { t: 'pk'; id: string; h: PokerHand[]; all?: boolean }
  | { t: 'pk'; id: string; n: PokerNews };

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
  if (message.t === 'bj' && BLACKJACK_ACTIONS.includes(message.a)) {
    if (message.a === 'hit') return isWhole(message.n) ? { t: 'bj', a: 'hit', n: message.n } : null;
    if (message.a !== 'join') return { t: 'bj', a: message.a as 'leave' | Exclude<BlackjackMove, 'hit'> };
    const proof = parseProof(message.proof) ?? undefined;
    return { t: 'bj', a: 'join', ...(proof && { proof }) };
  }
  if (message.t === 'qm' && isAddressLike(message.m)) return { t: 'qm', m: message.m };
  if (message.t === 'pk') return parsePoker(message);
  return null;
}

/** A base58 address. */
const isAddressLike = (value: unknown): value is string =>
  typeof value === 'string' && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value);

function parsePoker(message: Record<string, unknown>): ClientMessage | null {
  const { a } = message;
  if (a === 'lobby' || a === 'unwatch') return { t: 'pk', a };
  if (a === 'sync' && isAddressLike(message.m)) return { t: 'pk', a, m: message.m };
  if (a === 'watch' && isAddressLike(message.m)) {
    const proof = parseProof(message.proof) ?? undefined;
    return { t: 'pk', a, m: message.m, ...(proof && { proof }) };
  }
  if (a === 'act') {
    const move = (message.move ?? {}) as Record<string, unknown>;
    if (move.a === 'fold' || move.a === 'check' || move.a === 'call') return { t: 'pk', a, move: { a: move.a } };
    if (move.a === 'raise' && isWhole(move.to) && move.to > 0) return { t: 'pk', a, move: { a: 'raise', to: move.to } };
    return null;
  }
  if (a === 'say' && (message.c === 'v' || message.c === 'p') && typeof message.s === 'string') {
    // One line of plain text: control characters out, spaces collapsed.
    const s = message.s
      .replace(/[\p{Cc}\u2028\u2029]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return s && s.length <= POKER_CHAT_LENGTH ? { t: 'pk', a, c: message.c, s } : null;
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
