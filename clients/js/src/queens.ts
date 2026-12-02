/**
 * Queens: the rules of the two-player game, for the board in the browser.
 * They mirror `programs/solucky/src/queens.rs`, which is what decides a match;
 * both are tested against the same positions
 * (`test/fixtures/queens-positions.txt`, written by `bun run queens:positions`).
 *
 * A board is 64 squares, rank by rank from seat 0's back rank
 * (`rank * 8 + file`). A square holds a piece's kind in its low three bits and
 * its seat above them. Pieces move as in chess, without castling, en passant
 * or the pawn's double step; a pawn that reaches the far rank becomes a queen.
 */

import { type Match, MatchStatus, PRUNE_DELAY_SECONDS, Q_U_E_E_N_S, QUEENS_GRACE_SLOTS } from './generated';

/** Queens' game kind: its `Game` holds the entry and the fee. It has matches, never rounds. */
export const QUEENS = Q_U_E_E_N_S;

/** A match's stake, by tier, as a multiple of the game's entry (`QUEENS_STAKES` in the program). */
export const QUEENS_STAKES = [1n, 5n, 20n] as const;

/** Each seat's time for the whole match, by tier, in slots (`QUEENS_CLOCKS` in the program): 1, 3 and 5 minutes. */
export const QUEENS_CLOCKS = [150n, 450n, 750n] as const;

/** How long a slot lasts, about: what turns a clock in slots into time on screen. */
export const SLOT_MS = 400;

/** The seat a wallet or a browser key plays for in a match, or null. */
export function seatIn(match: Match, key: string): Seat | null {
  for (const seat of [0, 1] as const) if (match.players[seat] === key || match.delegates[seat] === key) return seat;
  return null;
}

/** Slots a seat has left at `slot`: its clock, less what the seat to move has used (the grace not counted). */
export function slotsLeft(match: Match, seat: number, slot: bigint): bigint {
  const left = match.clocks[seat]!;
  if (match.status !== MatchStatus.Playing || match.turn !== seat) return left;
  const used = slot - match.turnSlot - QUEENS_GRACE_SLOTS;
  return used > 0n ? left - used : left;
}

/** Whether anyone can end the match on time now: the seat to move has less than nothing left. */
export function flagFell(match: Match, slot: bigint): boolean {
  return match.status === MatchStatus.Playing && slotsLeft(match, match.turn, slot) < 0n;
}

/** Whether a waiting match can still be joined at `slot`. */
export function isJoinable(match: Match, slot: bigint): boolean {
  return match.status === MatchStatus.Waiting && slot <= match.expiresSlot;
}

/** Whether anyone can close a match now (`now` in ms, the cluster's clock): paid, and over for an hour. */
export function isMatchClosable(match: Match, now: number): boolean {
  return match.status === MatchStatus.Settled && now >= Number(match.endedAt + PRUNE_DELAY_SECONDS) * 1000;
}

/** A seat's army as dealt: how many queens, and its wildcard (`Piece.Empty` for none). */
export function armyOf(match: Match, seat: number): { queens: number; wildcard: number } {
  const army = match.armies[seat]!;
  return { queens: army & 3, wildcard: WILDCARDS[army >> 2] ?? Piece.Empty };
}

export const Piece = { Empty: 0, King: 1, Queen: 2, Rook: 3, Bishop: 4, Knight: 5, Pawn: 6 } as const;
export type PieceKind = (typeof Piece)[keyof typeof Piece];
export type Seat = 0 | 1;
export type QueensBoard = ArrayLike<number>;
export interface QueensMove {
  from: number;
  to: number;
}

/** What a wildcard roll deals, by its index: nothing, a knight, a rook, a bishop or a pawn. */
export const WILDCARDS = [Piece.Empty, Piece.Knight, Piece.Rook, Piece.Bishop, Piece.Pawn] as const;

export const pieceOf = (kind: number, seat: number): number => kind | (seat << 3);
export const kindOf = (piece: number): number => piece & 7;
export const seatOf = (piece: number): Seat => (piece >> 3) as Seat;
const owned = (piece: number, seat: number) => piece !== Piece.Empty && seatOf(piece) === seat;

/** The four straight rays, then the four diagonal ones, as [file, rank] steps. */
const RAYS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
] as const;
const KNIGHT_STEPS = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
] as const;

const at = (board: QueensBoard, file: number, rank: number): number | null =>
  file >= 0 && file < 8 && rank >= 0 && rank < 8 ? board[rank * 8 + file]! : null;

/** The rank a seat's pawns move towards, one step at a time: seat 0 goes up. */
const forward = (seat: number) => (seat === 0 ? 1 : -1);

/** Whether a piece of seat `by` attacks `square`. */
export function isAttacked(board: QueensBoard, square: number, by: number): boolean {
  const file = square % 8;
  const rank = Math.floor(square / 8);
  const knight = pieceOf(Piece.Knight, by);
  if (KNIGHT_STEPS.some(([df, dr]) => at(board, file + df, rank + dr) === knight)) return true;
  // A pawn attacks the two squares diagonally ahead of it, so it stands one rank behind.
  const pawn = pieceOf(Piece.Pawn, by);
  const behind = rank - forward(by);
  if (at(board, file - 1, behind) === pawn || at(board, file + 1, behind) === pawn) return true;
  for (let i = 0; i < RAYS.length; i++) {
    const [df, dr] = RAYS[i]!;
    let [x, y] = [file + df, rank + dr];
    for (let first = true; ; first = false) {
      const found = at(board, x, y);
      if (found === null) break;
      if (found !== Piece.Empty) {
        if (seatOf(found) === by) {
          const kind = kindOf(found);
          if (
            kind === Piece.Queen ||
            (kind === Piece.Rook && i < 4) ||
            (kind === Piece.Bishop && i >= 4) ||
            (kind === Piece.King && first)
          )
            return true;
        }
        break;
      }
      x += df;
      y += dr;
    }
  }
  return false;
}

/** Whether the piece on `from` moves to `to`, whatever it does to its own king. A king is never taken. */
function reaches(board: QueensBoard, from: number, to: number): boolean {
  const moving = board[from]!;
  const target = board[to]!;
  const seat = seatOf(moving);
  if (from === to || (target !== Piece.Empty && (seatOf(target) === seat || kindOf(target) === Piece.King)))
    return false;
  const file = from % 8;
  const rank = Math.floor(from / 8);
  const df = (to % 8) - file;
  const dr = Math.floor(to / 8) - rank;
  const kind = kindOf(moving);
  switch (kind) {
    case Piece.King:
      return Math.abs(df) <= 1 && Math.abs(dr) <= 1;
    case Piece.Knight:
      return (Math.abs(df) === 1 && Math.abs(dr) === 2) || (Math.abs(df) === 2 && Math.abs(dr) === 1);
    case Piece.Pawn:
      // One square ahead onto an empty square, or one diagonally ahead onto a piece to take.
      return dr === forward(seat) && (df === 0 ? target === Piece.Empty : Math.abs(df) === 1 && target !== Piece.Empty);
    case Piece.Queen:
    case Piece.Rook:
    case Piece.Bishop: {
      const straight = df === 0 || dr === 0;
      const diagonal = Math.abs(df) === Math.abs(dr);
      if (!((straight && kind !== Piece.Bishop) || (diagonal && kind !== Piece.Rook))) return false;
      const [sf, sr] = [Math.sign(df), Math.sign(dr)];
      for (let [x, y] = [file + sf, rank + sr]; y * 8 + x !== to; x += sf, y += sr) {
        if (board[y * 8 + x] !== Piece.Empty) return false;
      }
      return true;
    }
    default:
      return false;
  }
}

/** The square of a seat's king, or -1. */
export function kingSquare(board: QueensBoard, seat: number): number {
  const king = pieceOf(Piece.King, seat);
  for (let square = 0; square < 64; square++) if (board[square] === king) return square;
  return -1;
}

/** Whether a seat's king is attacked. */
export function inCheck(board: QueensBoard, seat: number): boolean {
  const king = kingSquare(board, seat);
  return king >= 0 && isAttacked(board, king, 1 - seat);
}

/** Whether `seat`'s king, on `king` before the move, is safe once `from` has moved to `to`. `work` is left as it was. */
function safeAfter(work: Uint8Array, seat: number, from: number, to: number, king: number): boolean {
  const [moving, taken] = [work[from]!, work[to]!];
  work[to] = moving;
  work[from] = Piece.Empty;
  const safe = !isAttacked(work, from === king ? to : king, 1 - seat);
  work[from] = moving;
  work[to] = taken;
  return safe;
}

/** Every move `seat` may make, by square of departure then of arrival. */
export function legalMoves(board: QueensBoard, seat: number): QueensMove[] {
  const work = Uint8Array.from(board);
  const king = kingSquare(work, seat);
  const moves: QueensMove[] = [];
  if (king < 0) return moves;
  for (let from = 0; from < 64; from++) {
    if (!owned(work[from]!, seat)) continue;
    for (let to = 0; to < 64; to++) {
      if (reaches(work, from, to) && safeAfter(work, seat, from, to, king)) moves.push({ from, to });
    }
  }
  return moves;
}

/** Whether `seat` may move the piece on `from` to `to`. */
export function isLegalMove(board: QueensBoard, seat: number, from: number, to: number): boolean {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from >= 64 || to < 0 || to >= 64) return false;
  if (!owned(board[from]!, seat) || !reaches(board, from, to)) return false;
  const king = kingSquare(board, seat);
  return king >= 0 && safeAfter(Uint8Array.from(board), seat, from, to, king);
}

/** The board once the piece on `from` has moved to `to`, taking what stood there. A pawn on the far rank becomes a queen. */
export function applyMove(board: QueensBoard, from: number, to: number): Uint8Array {
  const next = Uint8Array.from(board);
  const moving = next[from]!;
  const seat = seatOf(moving);
  const promotes = kindOf(moving) === Piece.Pawn && Math.floor(to / 8) === (seat === 0 ? 7 : 0);
  next[to] = promotes ? pieceOf(Piece.Queen, seat) : moving;
  next[from] = Piece.Empty;
  return next;
}

/**
 * Whether a move may be played as a match's first: it must not give check, so
 * that no match is won before both seats have seen the board.
 */
export function opensMatch(board: QueensBoard, seat: number, from: number, to: number): boolean {
  return !inCheck(applyMove(board, from, to), 1 - seat);
}

/**
 * Whether `seat` still has a piece that can force a mate: a queen, a rook or a
 * pawn. A lone bishop or knight cannot, so that side can no longer win.
 */
export function canMate(board: QueensBoard, seat: number): boolean {
  for (let square = 0; square < 64; square++) {
    const piece = board[square]!;
    const kind = kindOf(piece);
    if (owned(piece, seat) && (kind === Piece.Queen || kind === Piece.Rook || kind === Piece.Pawn)) return true;
  }
  return false;
}

/**
 * Where the game stands for the seat to move: it goes on (`play`, or `check`),
 * the seat is mated (`mate`) or has no move without being in check (`stale`, a
 * draw), or neither seat can mate any more (`dead`, a draw).
 */
export type Standing = 'play' | 'check' | 'mate' | 'stale' | 'dead';

export function standingOf(board: QueensBoard, seat: number): Standing {
  const check = inCheck(board, seat);
  if (legalMoves(board, seat).length === 0) return check ? 'mate' : 'stale';
  if (!canMate(board, 0) && !canMate(board, 1)) return 'dead';
  return check ? 'check' : 'play';
}

/** A square's name, as in chess: `a1` is seat 0's left corner. */
export function squareName(square: number): string {
  return `${'abcdefgh'[square % 8]}${Math.floor(square / 8) + 1}`;
}

const SYMBOLS = ' KQRBNP';

/** A board from its ranks, far rank first, as in chess notation: uppercase for seat 0 (`7k/8/8/8/8/8/8/KQ6`). */
export function parseBoard(ranks: string): Uint8Array {
  const board = new Uint8Array(64);
  const rows = ranks.split('/');
  if (rows.length !== 8) throw new Error(`Not a board: ${ranks}`);
  rows.forEach((row, i) => {
    let file = 0;
    for (const symbol of row) {
      if (/\d/.test(symbol)) {
        file += Number(symbol);
        continue;
      }
      const kind = SYMBOLS.indexOf(symbol.toUpperCase());
      if (kind < 1 || file > 7) throw new Error(`Not a board: ${ranks}`);
      board[(7 - i) * 8 + file++] = pieceOf(kind, symbol === symbol.toUpperCase() ? 0 : 1);
    }
    if (file !== 8) throw new Error(`Not a board: ${ranks}`);
  });
  return board;
}

/** A board as its ranks, far rank first: what `parseBoard` reads. */
export function formatBoard(board: QueensBoard): string {
  const rows: string[] = [];
  for (let rank = 7; rank >= 0; rank--) {
    let row = '';
    let empty = 0;
    for (let file = 0; file < 8; file++) {
      const piece = board[rank * 8 + file]!;
      if (piece === Piece.Empty) {
        empty++;
        continue;
      }
      const symbol = SYMBOLS[kindOf(piece)]!;
      row += (empty ? String(empty) : '') + (seatOf(piece) === 0 ? symbol : symbol.toLowerCase());
      empty = 0;
    }
    rows.push(row + (empty ? String(empty) : ''));
  }
  return rows.join('/');
}
