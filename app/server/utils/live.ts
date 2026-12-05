/**
 * The live table: who is on the play page right now. Presence only, never
 * game state: tickets, pots and draws come from the chain, where nobody can
 * fake them. A connection is anonymous (a random id), shows an optional
 * country flag, and can say "picking a number" while its keypad is in use,
 * or "just bet" in a game after its purchase confirmed: a nudge for the
 * others to read that game's round from the chain now rather than at their
 * next poll. It carries no number, and a fake one only costs a reload.
 *
 * Poker's tables play over it too (server/utils/pokerRoom.ts): there the
 * server deals, with spectators and a chat. So do blackjack's
 * (server/utils/blackjackRoom.ts), whose room also shows who is in it.
 *
 * It is also where the whole site hears what happens, as toasts: players
 * signing up and in (with a profile, server/utils/profile.ts), bets the
 * server read on-chain itself, so nobody can fake one, and wins the crank
 * just paid.
 *
 * Pure helpers here, so they can be tested without a socket; the handler is
 * in server/routes/_live.ts.
 */

import type { BaccaratChat, BaccaratHand, BaccaratInvite, BaccaratView } from '../../app/utils/baccarat';
import type { BlackjackChat, BlackjackInvite, BlackjackMove, BlackjackView } from '../../app/utils/blackjack';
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
   * everyone who bet; for the roulette's stakes, from the transaction `s`.
   */
  | { t: 'bet'; g: number; p?: number; n?: number[]; s?: string }
  /**
   * Blackjack, as poker below: the room (its tables, and with a `proof` the
   * player among its people), a table to watch, a chain change to read, a
   * move (a hit names the cards `n` the player held), a line of chat (the
   * room's when no table is watched), and an invitation of the wallet `to`
   * to the table being watched.
   */
  | { t: 'bj'; a: 'lobby'; proof?: Proof }
  | { t: 'bj'; a: 'watch'; m: string; proof?: Proof }
  | { t: 'bj'; a: 'unwatch' }
  /** Leaving the room altogether: the page closed. */
  | { t: 'bj'; a: 'leave' }
  | { t: 'bj'; a: 'sync'; m: string }
  | { t: 'bj'; a: 'act'; move: BlackjackMove }
  | { t: 'bj'; a: 'say'; c: 'v' | 'p'; s: string }
  | { t: 'bj'; a: 'invite'; to: string }
  /**
   * Baccarat, as blackjack above but with no moves: the chain deals. The
   * room, a table to watch, a chain change to read, a line of chat, and an
   * invitation of the wallet `to` to the table being watched.
   */
  | { t: 'bc'; a: 'lobby'; proof?: Proof }
  | { t: 'bc'; a: 'watch'; m: string; proof?: Proof }
  | { t: 'bc'; a: 'unwatch' }
  | { t: 'bc'; a: 'leave' }
  | { t: 'bc'; a: 'sync'; m: string }
  | { t: 'bc'; a: 'say'; c: 'v' | 'p'; s: string }
  | { t: 'bc'; a: 'invite'; to: string }
  /** Queens: the match at address `m` just changed on-chain (opened, a seat taken, a move, its end): the server reads it. */
  | { t: 'qm'; m: string }
  /** Queens: open a match, as the wallet the proof shows or as a spectator; or close it. */
  | { t: 'qm'; a: 'watch'; m: string; proof?: Proof }
  | { t: 'qm'; a: 'unwatch' }
  /** Poker: follow the list of tables. */
  | { t: 'pk'; a: 'lobby' }
  /** Poker: open the table at address `m`, as the wallet of the sign-in `proof` or as a spectator; or close it. */
  | { t: 'pk'; a: 'watch'; m: string; proof?: Proof }
  | { t: 'pk'; a: 'unwatch' }
  /** Poker: the table at `m` just changed on-chain (opened, chips bought, a seat left): the server reads it. */
  | { t: 'pk'; a: 'sync'; m: string }
  /** Poker: a move at the table being watched, or a line in its viewers' (`v`) or players' (`p`) chat. */
  | { t: 'pk'; a: 'act'; move: PokerMove }
  | { t: 'pk'; a: 'say'; c: 'v' | 'p'; s: string }
  /** A line in the site's chat, with the sign-in proof each time: a sleeping socket forgets who it was. */
  | { t: 'chat'; s: string; proof: Proof };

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
  /**
   * Blackjack: every table as a spectator sees it, the people in the room,
   * the table `id` as you see it (null: there is none), lines of a chat
   * (`id` is 'lobby' for the room's), or an invitation to a table.
   */
  | { t: 'bj'; l: BlackjackView[] }
  | { t: 'bj'; p: Who[] }
  | { t: 'bj'; id: string; v: BlackjackView | null }
  | { t: 'bj'; id: string; c: BlackjackChat[]; all?: boolean }
  | { t: 'bj'; inv: BlackjackInvite }
  /**
   * Baccarat: every table, the people in the room, the table `id` (null:
   * there is none), lines of a chat (`id` is 'lobby' for the room's), the
   * hands a table played, or an invitation to a table.
   */
  | { t: 'bc'; l: BaccaratView[] }
  | { t: 'bc'; p: Who[] }
  | { t: 'bc'; id: string; v: BaccaratView | null }
  | { t: 'bc'; id: string; c: BaccaratChat[]; all?: boolean }
  | { t: 'bc'; id: string; h: BaccaratHand[]; all?: boolean }
  | { t: 'bc'; inv: BaccaratInvite }
  /**
   * A Queens match changed: whoever has it open reads it from the chain now.
   * A nudge like `bet`, with no move in it, so a fake one costs a read.
   */
  | { t: 'qm'; m: string }
  /** A player opened Queens match `m` for wallet `to` alone: a challenge. Everyone gets it; that wallet's pages show it. */
  | { t: 'qc'; to: string; from: Who; m: string }
  /** Poker: the list of tables. */
  | { t: 'pk'; l: PokerSummary[] }
  /** Poker: the table `id` as you see it (null: there is none), lines of its chat (`all`: the whole of it), or its news. */
  | { t: 'pk'; id: string; v: PokerView | null }
  | { t: 'pk'; id: string; c: PokerChat[]; all?: boolean }
  | { t: 'pk'; id: string; h: PokerHand[]; all?: boolean }
  | { t: 'pk'; id: string; n: PokerNews }
  /** Lines of the site's chat; `all`: the whole of it, after the operator removed some. */
  | { t: 'chat'; c: PokerChat[]; all?: boolean };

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
    const signature =
      typeof message.s === 'string' && /^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(message.s) ? message.s : null;
    return {
      t: 'bet',
      g: message.g as number,
      ...(numbers && { p: message.p as number, n: numbers }),
      ...(signature && { s: signature }),
    };
  }
  if (message.t === 'bj') return parseBlackjack(message);
  if (message.t === 'bc') return parseBaccarat(message);
  if (message.t === 'qm') {
    if (message.a === 'unwatch') return { t: 'qm', a: 'unwatch' };
    if (!isAddressLike(message.m)) return null;
    if (message.a !== 'watch') return { t: 'qm', m: message.m };
    const proof = parseProof(message.proof) ?? undefined;
    return { t: 'qm', a: 'watch', m: message.m, ...(proof && { proof }) };
  }
  if (message.t === 'pk') return parsePoker(message);
  if (message.t === 'chat') {
    const s = chatText(message.s);
    const proof = parseProof(message.proof);
    return s && proof ? { t: 'chat', s, proof } : null;
  }
  return null;
}

/** One line of plain text: control characters out, spaces collapsed; null if empty or too long. */
function chatText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const s = value
    .replace(/[\p{Cc}\u2028\u2029]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s && s.length <= POKER_CHAT_LENGTH ? s : null;
}

/** A base58 address. */
const isAddressLike = (value: unknown): value is string =>
  typeof value === 'string' && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value);

/** What poker's and blackjack's tables are asked alike: the list, a table to watch, a chain read, a line of chat. */
function parseRoom<T extends 'pk' | 'bj' | 'bc'>(t: T, message: Record<string, unknown>) {
  const { a } = message;
  if (a === 'lobby' || a === 'unwatch') return { t, a } as const;
  if (a === 'sync' && isAddressLike(message.m)) return { t, a, m: message.m } as const;
  if (a === 'watch' && isAddressLike(message.m)) {
    const proof = parseProof(message.proof) ?? undefined;
    return { t, a, m: message.m, ...(proof && { proof }) } as const;
  }
  if (a === 'say' && (message.c === 'v' || message.c === 'p')) {
    const s = chatText(message.s);
    return s ? ({ t, a, c: message.c, s } as const) : null;
  }
  return null;
}

function parsePoker(message: Record<string, unknown>): ClientMessage | null {
  if (message.a !== 'act') return parseRoom('pk', message);
  const move = (message.move ?? {}) as Record<string, unknown>;
  if (move.a === 'fold' || move.a === 'check' || move.a === 'call') return { t: 'pk', a: 'act', move: { a: move.a } };
  if (move.a === 'raise' && isWhole(move.to) && move.to > 0)
    return { t: 'pk', a: 'act', move: { a: 'raise', to: move.to } };
  return null;
}

function parseBaccarat(message: Record<string, unknown>): ClientMessage | null {
  const { a } = message;
  if (a === 'lobby') {
    const proof = parseProof(message.proof) ?? undefined;
    return { t: 'bc', a, ...(proof && { proof }) };
  }
  if (a === 'leave') return { t: 'bc', a };
  if (a === 'invite') return isAddressLike(message.to) ? { t: 'bc', a, to: message.to } : null;
  return parseRoom('bc', message);
}

function parseBlackjack(message: Record<string, unknown>): ClientMessage | null {
  const { a } = message;
  if (a === 'lobby') {
    const proof = parseProof(message.proof) ?? undefined;
    return { t: 'bj', a, ...(proof && { proof }) };
  }
  if (a === 'leave') return { t: 'bj', a };
  if (a === 'invite') return isAddressLike(message.to) ? { t: 'bj', a, to: message.to } : null;
  if (a !== 'act') return parseRoom('bj', message);
  const move = (message.move ?? {}) as Record<string, unknown>;
  if (move.a === 'stand') return { t: 'bj', a, move: { a: 'stand' } };
  if (move.a === 'hit' && isWhole(move.n)) return { t: 'bj', a, move: { a: 'hit', n: move.n } };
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
