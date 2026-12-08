/**
 * What a finished game means for the leaderboard: who played it, who won,
 * lost or drew, and what each winner was paid. Built from the accounts the
 * crank reads anyway while it settles (`onResult` in settle.ts); the site
 * keeps the totals (app/server/utils/stats.ts), each game once by its `ref`.
 */
import type { Address } from '@solana/kit';

import { BACCARAT, seatsOf } from './baccarat';
import { BLACKJACK, sideOf } from './blackjack';
import {
  type BlackjackTable,
  BlackjackStatus,
  type Match,
  MatchResult,
  MatchStatus,
  Outcome,
  type PokerTable,
  PokerStatus,
  type Round,
  RoundStatus,
  Side,
  type Table,
  TableStatus,
} from './generated';
import { POKER, seatedAt } from './poker';
import { QUEENS } from './queens';
import { GameKind } from './time';

/** Won, lost or drew. */
export type ResultOf = 'w' | 'l' | 'd';

export interface GameResult {
  /** The game kind. */
  g: number;
  /** The account the game was played in (and the hand, at baccarat): the same game always has the same one. */
  ref: string;
  /** Each player, and what a winner was paid, in chips. */
  players: { a: Address; o: ResultOf; won: number }[];
}

const DEFAULT_KEY = '11111111111111111111111111111111';

/**
 * A paid lottery or Guess round: its winner only, since the other tickets
 * are not worth listing. A roulette round can pay many bets: the crank
 * reports them as it pays them (`settle.ts`).
 */
export function resultOfRound(address: Address, round: Round): GameResult | null {
  if (round.status !== RoundStatus.Settled || round.winner === DEFAULT_KEY || round.kind === GameKind.Roulette)
    return null;
  return { g: round.kind, ref: address, players: [{ a: round.winner, o: 'w', won: Number(round.payout) }] };
}

/** A paid Queens match. */
export function resultOfMatch(address: Address, match: Match): GameResult | null {
  if (match.status !== MatchStatus.Settled || match.result === MatchResult.Pending) return null;
  const players = (match.players as Address[]).map((a, seat) => {
    if (match.result === MatchResult.Draw) return { a, o: 'd' as const, won: 0 };
    const won = match.result === (seat === 0 ? MatchResult.Seat0 : MatchResult.Seat1);
    return { a, o: won ? ('w' as const) : ('l' as const), won: won ? Number(match.payout) : 0 };
  });
  return { g: QUEENS, ref: address, players };
}

/** A paid poker tournament: its paid places won, the other seats lost. */
export function resultOfPokerTable(address: Address, table: PokerTable): GameResult | null {
  if (table.status !== PokerStatus.Settled) return null;
  const paid = new Map<string, number>();
  table.winners.forEach((winner, place) => {
    if (winner !== DEFAULT_KEY) paid.set(winner, (paid.get(winner) ?? 0) + Number(table.payouts[place]));
  });
  const players = seatedAt(table).map((a) =>
    paid.has(a) ? { a, o: 'w' as const, won: paid.get(a)! } : { a, o: 'l' as const, won: 0 },
  );
  return { g: POKER, ref: address, players };
}

/** A paid blackjack table: the side that won, against the other. */
export function resultOfBlackjackTable(address: Address, table: BlackjackTable): GameResult | null {
  if (table.status !== BlackjackStatus.Settled) return null;
  const sides = [...table.sides];
  const players = table.seats.flatMap((a, seat) => {
    if (a === DEFAULT_KEY) return [];
    const won = sideOf(seat, sides) === table.winner;
    return [{ a, o: won ? ('w' as const) : ('l' as const), won: won ? Number(table.payout) : 0 }];
  });
  return { g: BLACKJACK, ref: address, players };
}

/** A baccarat table's last hand: the side that won against the other, or a tie. */
export function resultOfTable(address: Address, table: Table): GameResult | null {
  if (table.status !== TableStatus.Dealt || table.outcome === Outcome.Pending) return null;
  const side = (s: Side, o: ResultOf) =>
    seatsOf(table, s)
      .filter((a): a is Address => a !== null)
      .map((a) => ({ a, o, won: o === 'w' ? Number(table.payout) : 0 }));
  const tie = table.outcome === Outcome.Tie;
  const playerWon = table.outcome === Outcome.Player;
  const players = [
    ...side(Side.Player, tie ? 'd' : playerWon ? 'w' : 'l'),
    ...side(Side.Banker, tie ? 'd' : playerWon ? 'l' : 'w'),
  ];
  return { g: BACCARAT, ref: `${address}:${table.round}`, players };
}
