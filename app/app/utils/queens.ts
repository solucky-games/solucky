import { kindOf, Piece, seatOf } from '@solucky/client';

/** A piece's chess figure, by kind: the same solid figures for both seats, told apart by colour. */
export const QUEENS_FIGURES = ['', '♚', '♛', '♜', '♝', '♞', '♟'] as const;

/** A piece's word in the dictionary (`queens.pieces.<key>`), by kind. */
export const QUEENS_PIECE_KEYS = ['', 'king', 'queen', 'rook', 'bishop', 'knight', 'pawn'] as const;

/** How a match ended, as its word in the dictionary (`queens.reasons.<key>`), by `EndReason`. */
export const QUEENS_REASON_KEYS = [
  'pending',
  'checkmate',
  'stalemate',
  'material',
  'agreed',
  'time',
  'resigned',
  'moveCap',
] as const;

/** A clock's time left as `m:ss`, or `s.t` under ten seconds. */
export function formatClock(ms: number): string {
  if (ms < 10_000) return (Math.floor(ms / 100) / 10).toFixed(1);
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** The squares in the order a seat sees them, its own back rank at the bottom: rows from the top, left to right. */
export function squaresFor(seat: number): number[] {
  const squares = Array.from({ length: 64 }, (_, i) => (7 - Math.floor(i / 8)) * 8 + (i % 8));
  return seat === 1 ? squares.reverse() : squares;
}

/** A seat's army as dealt, as figures: its king, its queens and its wildcard, if it has one. */
export function armyFigures(army: { queens: number; wildcard: number }): string {
  return (
    QUEENS_FIGURES[Piece.King] +
    QUEENS_FIGURES[Piece.Queen].repeat(army.queens) +
    (army.wildcard === Piece.Empty ? '' : QUEENS_FIGURES[army.wildcard]!)
  );
}

/**
 * The move from one board to the next, or null unless one piece left its
 * square for another of the same side (taking what stood there, or promoting
 * on it). The 3D board slides it, whatever the match's last move says.
 */
export function boardMove(
  before: ArrayLike<number>,
  after: ArrayLike<number>,
): { from: number; to: number; taken: number } | null {
  const changed: number[] = [];
  for (let square = 0; square < 64; square++) if (before[square] !== after[square]) changed.push(square);
  if (changed.length !== 2) return null;
  const [a, b] = changed as [number, number];
  const from = kindOf(after[a]!) === Piece.Empty ? a : b;
  const to = from === a ? b : a;
  const moving = before[from]!;
  const landed = after[to]!;
  const empty = (piece: number) => kindOf(piece) === Piece.Empty;
  if (!empty(after[from]!) || empty(moving) || empty(landed) || seatOf(moving) !== seatOf(landed)) return null;
  return { from, to, taken: before[to]! };
}
