/**
 * Writes the positions the two Queens rule engines are held to,
 * clients/js/test/fixtures/queens-positions.txt: a few worked out by hand,
 * then positions out of seeded random games, as the TypeScript rules
 * (clients/js/src/queens.ts) read them. The program's tests check that the
 * Rust rules (programs/solucky/src/queens.rs) read every one the same way.
 * Run it again whenever the rules change, and commit the file.
 *
 *   bun run queens:positions
 *
 * A line is a board (ranks from the far one, uppercase for seat 0), the seat
 * to move, where it stands (play, check, mate, stale or dead) and its legal
 * moves by square of departure then of arrival, or `-`.
 */
import {
  applyMove,
  formatBoard,
  inCheck,
  legalMoves,
  parseBoard,
  Piece,
  pieceOf,
  squareName,
  standingOf,
  WILDCARDS,
} from '@solucky/client';

/** Worked out by hand: the rules have to agree with these, not the other way round. */
const BY_HAND = [
  // Bare kings, a lone bishop against a lone knight: nobody can mate.
  '7k/8/8/8/8/8/8/K7 0 dead a1b1 a1a2 a1b2',
  '6nk/8/8/8/8/8/8/KB6 1 dead g8f6 g8h6 g8e7 h8g7',
  // A pawn steps one square, never two, and takes diagonally; seat 1's go down the board.
  '7k/8/8/8/8/8/P7/K7 0 play a1b1 a1b2 a2a3',
  'k7/p7/8/8/8/8/8/7K 1 play a7a6 a8b7 a8b8',
  '7k/8/8/8/8/1p1q4/2P5/K7 0 play a1b1 a1b2 c2b3 c2c3 c2d3',
  // A pinned queen stays on the line of the pin.
  '4k3/4q3/8/8/8/8/4R3/4K3 1 play e7e2 e7e3 e7e4 e7e5 e7e6 e8d7 e8f7 e8d8 e8f8',
  // Check with a way out.
  '7k/8/8/8/8/8/8/K6R 1 check h8g7 h8g8',
  // Mates: on the back rank, smothered, and by a queen its king defends.
  'R5k1/5ppp/8/8/8/8/8/K7 1 mate -',
  '6rk/5Npp/8/8/8/8/8/K7 1 mate -',
  '8/8/8/8/8/8/1q6/K1k5 0 mate -',
  // No move and no check: a draw.
  '7k/5Q2/8/8/8/8/8/K7 1 stale -',
];

/** How many positions of each standing the random games give the file. */
const WANTED = { mate: 40, stale: 40, dead: 40, check: 60, play: 120 };
const OUT = new URL('../clients/js/test/fixtures/queens-positions.txt', import.meta.url);

function line(board: Uint8Array, seat: number): string {
  const moves = legalMoves(board, seat).map((move) => squareName(move.from) + squareName(move.to));
  return `${formatBoard(board)} ${seat} ${standingOf(board, seat)} ${moves.join(' ') || '-'}`;
}

for (const written of BY_HAND) {
  const [board, seat] = written.split(' ');
  const read = line(parseBoard(board!), Number(seat));
  if (read !== written) throw new Error(`The rules read\n  ${read}\nwhere by hand it is\n  ${written}`);
}

// mulberry32: the same games on every run.
let state = 0x51ac_c0de;
function random(below: number): number {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return Math.floor((((t ^ (t >>> 14)) >>> 0) / 2 ** 32) * below);
}

/** Two armies anywhere on their own two home ranks (a pawn on the front one): unlike a dealt start, pieces may be attacked. */
function start(): Uint8Array {
  const board = new Uint8Array(64);
  for (const seat of [0, 1]) {
    const wildcard = WILDCARDS[random(WILDCARDS.length)]!;
    const army: number[] = [Piece.King, ...Array<number>(1 + random(3)).fill(Piece.Queen)];
    if (wildcard !== Piece.Empty) army.push(wildcard);
    for (const kind of army) {
      for (;;) {
        const rank = kind === Piece.Pawn ? 1 : random(2);
        const square = (seat === 0 ? rank : 7 - rank) * 8 + random(8);
        if (board[square] !== Piece.Empty) continue;
        board[square] = pieceOf(kind, seat);
        break;
      }
    }
  }
  return board;
}

const found = new Map<string, Set<string>>(Object.keys(WANTED).map((standing) => [standing, new Set()]));
const full = () => Object.entries(WANTED).every(([standing, wanted]) => found.get(standing)!.size >= wanted);
for (let game = 0; game < 200_000 && !full(); game++) {
  let board = start();
  let seat = random(2);
  // A position where the seat that just moved is in check cannot come up in a game.
  if (inCheck(board, 1 - seat)) continue;
  for (let ply = 0; ply < 80; ply++) {
    const standing = standingOf(board, seat);
    const lines = found.get(standing)!;
    // Early positions crowd out the rest: the plain ones are taken one in eight.
    if (lines.size < WANTED[standing] && (standing !== 'play' || random(8) === 0)) lines.add(line(board, seat));
    const moves = legalMoves(board, seat);
    if (standing === 'dead' || moves.length === 0) break;
    const move = moves[random(moves.length)]!;
    board = applyMove(board, move.from, move.to);
    seat = 1 - seat;
  }
}
if (!full()) throw new Error('The random games ran out before the file was full.');

await Bun.write(
  OUT,
  [
    '# The positions both Queens rule engines are tested against. Written by `bun run queens:positions`: do not edit.',
    '# board (ranks from the far one, uppercase for seat 0), seat to move, standing, legal moves.',
    '# By hand',
    ...BY_HAND,
    '# From random games',
    ...[...found.values()].flatMap((lines) => [...lines]),
    '',
  ].join('\n'),
);
console.log(`${BY_HAND.length} positions by hand, ${[...found].map(([s, l]) => `${l.size} ${s}`).join(', ')}`);
