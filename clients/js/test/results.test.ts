import type { Address } from '@solana/kit';
import { describe, expect, it } from 'vitest';

import {
  type BlackjackTable,
  BlackjackStatus,
  GameKind,
  type Match,
  MatchResult,
  MatchStatus,
  Outcome,
  type PokerTable,
  PokerStatus,
  resultOfBlackjackTable,
  resultOfMatch,
  resultOfPokerTable,
  resultOfRound,
  resultOfTable,
  type Round,
  RoundStatus,
  type Table,
  TableStatus,
  TABLE_MAX_SIDE,
} from '../src';

const NONE = '11111111111111111111111111111111' as Address;
const [A, B, C, D] = ['Ana', 'Bea', 'Cai', 'Dov'].map((name) => `${name}${'1'.repeat(40)}` as Address) as [
  Address,
  Address,
  Address,
  Address,
];
const ref = 'Ref1111111111111111111111111111111111111111' as Address;

describe('game results for the leaderboard', () => {
  it('gives a paid round its winner, and nothing before', () => {
    const round = { kind: GameKind.Daily, status: RoundStatus.Settled, winner: A, payout: 800n } as Round;
    expect(resultOfRound(ref, round)).toEqual({ g: 0, ref, players: [{ a: A, o: 'w', won: 800 }] });
    expect(resultOfRound(ref, { ...round, status: RoundStatus.Drawn })).toBeNull();
    expect(resultOfRound(ref, { ...round, winner: NONE })).toBeNull();
  });

  it('gives a paid match a winner and a loser, or a draw', () => {
    const match = { status: MatchStatus.Settled, players: [A, B], result: MatchResult.Seat1, payout: 190n } as Match;
    expect(resultOfMatch(ref, match)?.players).toEqual([
      { a: A, o: 'l', won: 0 },
      { a: B, o: 'w', won: 190 },
    ]);
    expect(resultOfMatch(ref, { ...match, result: MatchResult.Draw })?.players.map((p) => p.o)).toEqual(['d', 'd']);
    expect(resultOfMatch(ref, { ...match, status: MatchStatus.Over })).toBeNull();
  });

  it('pays a tournament’s places, even one player in two of them', () => {
    const table = {
      status: PokerStatus.Settled,
      seats: [A, B, NONE, C],
      winners: [C, A, NONE],
      payouts: [70n, 30n, 0n],
    } as unknown as PokerTable;
    expect(resultOfPokerTable(ref, table)?.players).toEqual([
      { a: A, o: 'w', won: 30 },
      { a: B, o: 'l', won: 0 },
      { a: C, o: 'w', won: 70 },
    ]);
    expect(resultOfPokerTable(ref, { ...table, status: PokerStatus.Refunded })).toBeNull();
  });

  it('pays the side that won at blackjack', () => {
    const table = {
      status: BlackjackStatus.Settled,
      sides: new Uint8Array([2, 1]),
      seats: [A, B, C],
      winner: 1,
      payout: 160n,
    } as unknown as BlackjackTable;
    expect(resultOfBlackjackTable(ref, table)?.players).toEqual([
      { a: A, o: 'l', won: 0 },
      { a: B, o: 'l', won: 0 },
      { a: C, o: 'w', won: 160 },
    ]);
  });

  it('keeps each baccarat hand apart, and a tie draws', () => {
    const seats = Array.from({ length: 2 * TABLE_MAX_SIDE }, () => NONE);
    seats[0] = A;
    seats[TABLE_MAX_SIDE] = B;
    seats[TABLE_MAX_SIDE + 1] = D;
    const table = {
      status: TableStatus.Dealt,
      sides: new Uint8Array([1, 2]),
      seats,
      outcome: Outcome.Banker,
      payout: 90n,
      round: 3,
    } as unknown as Table;
    expect(resultOfTable(ref, table)).toEqual({
      g: 4,
      ref: `${ref}:3`,
      players: [
        { a: A, o: 'l', won: 0 },
        { a: B, o: 'w', won: 90 },
        { a: D, o: 'w', won: 90 },
      ],
    });
    expect(resultOfTable(ref, { ...table, outcome: Outcome.Tie })?.players.map((p) => p.o)).toEqual(['d', 'd', 'd']);
    expect(resultOfTable(ref, { ...table, status: TableStatus.Open })).toBeNull();
  });
});
