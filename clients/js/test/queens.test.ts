import { describe, expect, test } from 'bun:test';

import { MatchStatus } from '../src/generated';
import {
  applyMove,
  flagFell,
  slotsLeft,
  formatBoard,
  isLegalMove,
  legalMoves,
  opensMatch,
  parseBoard,
  Piece,
  pieceOf,
  squareName,
  standingOf,
} from '../src/queens';

// The positions the program's rules are tested against too (`bun run queens:positions`).
const positions = (await Bun.file(new URL('./fixtures/queens-positions.txt', import.meta.url)).text())
  .split('\n')
  .filter((line) => line && !line.startsWith('#'));

describe('queens rules', () => {
  test('agree with the shared positions', () => {
    expect(positions.length).toBeGreaterThanOrEqual(200);
    for (const line of positions) {
      const [ranks, seat, standing, ...moves] = line.split(' ');
      const board = parseBoard(ranks!);
      expect(formatBoard(board)).toBe(ranks!);
      expect(standingOf(board, Number(seat)), line).toBe(standing as never);
      const legal = legalMoves(board, Number(seat));
      expect(legal.map((move) => squareName(move.from) + squareName(move.to)).join(' ') || '-', line).toBe(
        moves.join(' '),
      );
      // The one-move check says the same as the list, for every pair of squares.
      const listed = new Set(legal.map((move) => move.from * 64 + move.to));
      let agrees = true;
      for (let pair = 0; pair < 64 * 64; pair++) {
        agrees &&= isLegalMove(board, Number(seat), pair >> 6, pair & 63) === listed.has(pair);
      }
      expect(agrees, line).toBe(true);
    }
  });

  test('a pawn becomes a queen on the far rank', () => {
    const board = applyMove(applyMove(parseBoard('8/P7/8/8/8/8/1p6/K6k'), 48, 56), 9, 1);
    expect(formatBoard(board)).toBe('Q7/8/8/8/8/8/8/Kq5k');
  });

  test('a first move cannot give check', () => {
    const board = parseBoard('7k/8/8/8/8/8/8/KQ6');
    expect(opensMatch(board, 0, 1, 57)).toBe(false);
    expect(opensMatch(board, 0, 1, 2)).toBe(true);
  });

  test('a move leaves the board it was made on as it was', () => {
    const board = parseBoard('7k/8/8/8/8/8/8/KQ6');
    applyMove(board, 1, 57);
    expect(formatBoard(board)).toBe('7k/8/8/8/8/8/8/KQ6');
    expect(board[1]).toBe(pieceOf(Piece.Queen, 0));
  });

  test('refuse what is not a move', () => {
    const board = parseBoard('7k/8/8/8/8/8/8/KQ6');
    for (const [seat, from, to] of [
      [0, 1, 1],
      [0, 1, 0],
      [1, 1, 9],
      [0, 2, 3],
      [0, 1, 64],
      [0, -1, 1],
      [0, 1.5, 2],
      [0, Number.NaN, 2],
    ] as const) {
      expect(isLegalMove(board, seat, from, to)).toBe(false);
    }
    expect(isLegalMove(board, 0, 1, 57)).toBe(true);
    expect(() => parseBoard('8/8/8')).toThrow();
    expect(() => parseBoard('9/8/8/8/8/8/8/8')).toThrow();
    expect(() => parseBoard('7x/8/8/8/8/8/8/8')).toThrow();
  });
});

describe('clocks', () => {
  // Seat 0 to move since slot 100 with 150 slots left; the first 2 slots of a move are free.
  const match = { status: MatchStatus.Playing, turn: 0, clocks: [150n, 150n], turnSlot: 100n } as unknown as Parameters<
    typeof slotsLeft
  >[0];

  test('charges the seat to move, after the grace', () => {
    expect(slotsLeft(match, 0, 102n)).toBe(150n);
    expect(slotsLeft(match, 0, 112n)).toBe(140n);
    expect(slotsLeft(match, 1, 112n)).toBe(150n);
  });

  test('drops the flag when nothing is left', () => {
    expect(flagFell(match, 252n)).toBe(false);
    expect(flagFell(match, 253n)).toBe(true);
  });
});
