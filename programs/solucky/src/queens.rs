//! Queens: the rules of the two-player game, as pure functions over a board.
//!
//! Each seat is dealt a king, one to three queens and a wildcard (a knight, a
//! rook, a bishop, a pawn or nothing) on random squares of its own two home
//! ranks, placed so that nothing is attacked before the first move. Pieces
//! move as in chess, without castling, en passant or the pawn's double step; a
//! pawn that reaches the far rank becomes a queen. `clients/js/src/queens.ts`
//! mirrors these rules for the board in the browser, and both are tested
//! against the same positions (`clients/js/test/fixtures/queens-positions.txt`).

/// The 64 squares, rank by rank from seat 0's back rank: `rank * 8 + file`.
pub type Board = [u8; 64];

pub const EMPTY: u8 = 0;
pub const KING: u8 = 1;
pub const QUEEN: u8 = 2;
pub const ROOK: u8 = 3;
pub const BISHOP: u8 = 4;
pub const KNIGHT: u8 = 5;
pub const PAWN: u8 = 6;

/// A wildcard roll, in the order of `WILDCARDS`: nothing, knight, rook, bishop, pawn.
pub const WILDCARDS: [u8; 5] = [EMPTY, KNIGHT, ROOK, BISHOP, PAWN];
/// The most queens a seat is dealt.
pub const MAX_QUEENS: u16 = 3;

/// A square holds a piece's kind in its low three bits and its seat above them.
#[inline]
pub const fn piece(kind: u8, seat: u8) -> u8 {
    kind | (seat << 3)
}

#[inline]
pub const fn kind_of(piece: u8) -> u8 {
    piece & 7
}

#[inline]
pub const fn seat_of(piece: u8) -> u8 {
    piece >> 3
}

#[inline]
fn owned(piece: u8, seat: u8) -> bool {
    piece != EMPTY && seat_of(piece) == seat
}

/// The four straight rays, then the four diagonal ones, as (file, rank) steps.
const RAYS: [(i8, i8); 8] = [
    (1, 0),
    (-1, 0),
    (0, 1),
    (0, -1),
    (1, 1),
    (1, -1),
    (-1, 1),
    (-1, -1),
];
const KNIGHT_STEPS: [(i8, i8); 8] = [
    (1, 2),
    (2, 1),
    (2, -1),
    (1, -2),
    (-1, -2),
    (-2, -1),
    (-2, 1),
    (-1, 2),
];

#[inline]
fn at(board: &Board, file: i8, rank: i8) -> Option<u8> {
    if (0..8).contains(&file) && (0..8).contains(&rank) {
        Some(board[(rank * 8 + file) as usize])
    } else {
        None
    }
}

/// The rank a seat's pawns move towards, one step at a time: seat 0 goes up.
#[inline]
const fn forward(seat: u8) -> i8 {
    if seat == 0 {
        1
    } else {
        -1
    }
}

/// Whether a piece of seat `by` attacks `square`.
pub fn attacked(board: &Board, square: usize, by: u8) -> bool {
    let (file, rank) = ((square % 8) as i8, (square / 8) as i8);
    let knight = Some(piece(KNIGHT, by));
    if KNIGHT_STEPS
        .iter()
        .any(|(df, dr)| at(board, file + df, rank + dr) == knight)
    {
        return true;
    }
    // A pawn attacks the two squares diagonally ahead of it, so it stands one rank behind.
    let pawn = Some(piece(PAWN, by));
    let behind = rank - forward(by);
    if at(board, file - 1, behind) == pawn || at(board, file + 1, behind) == pawn {
        return true;
    }
    for (i, (df, dr)) in RAYS.iter().enumerate() {
        let (mut x, mut y) = (file + df, rank + dr);
        let mut first = true;
        while let Some(found) = at(board, x, y) {
            if found != EMPTY {
                if seat_of(found) == by {
                    let kind = kind_of(found);
                    if kind == QUEEN
                        || (kind == ROOK && i < 4)
                        || (kind == BISHOP && i >= 4)
                        || (kind == KING && first)
                    {
                        return true;
                    }
                }
                break;
            }
            x += df;
            y += dr;
            first = false;
        }
    }
    false
}

/// Whether the piece on `from` moves to `to`, whatever it does to its own king. A king is never taken.
fn reaches(board: &Board, from: usize, to: usize) -> bool {
    let (moving, target) = (board[from], board[to]);
    let seat = seat_of(moving);
    if from == to || (target != EMPTY && (seat_of(target) == seat || kind_of(target) == KING)) {
        return false;
    }
    let (file, rank) = ((from % 8) as i8, (from / 8) as i8);
    let (df, dr) = ((to % 8) as i8 - file, (to / 8) as i8 - rank);
    match kind_of(moving) {
        KING => df.abs() <= 1 && dr.abs() <= 1,
        KNIGHT => (df.abs() == 1 && dr.abs() == 2) || (df.abs() == 2 && dr.abs() == 1),
        // One square ahead onto an empty square, or one diagonally ahead onto a piece to take.
        PAWN => {
            dr == forward(seat)
                && if df == 0 {
                    target == EMPTY
                } else {
                    df.abs() == 1 && target != EMPTY
                }
        }
        kind @ (QUEEN | ROOK | BISHOP) => {
            let straight = df == 0 || dr == 0;
            let diagonal = df.abs() == dr.abs();
            if !((straight && kind != BISHOP) || (diagonal && kind != ROOK)) {
                return false;
            }
            let (sf, sr) = (df.signum(), dr.signum());
            let (mut x, mut y) = (file + sf, rank + sr);
            while (y * 8 + x) as usize != to {
                if board[(y * 8 + x) as usize] != EMPTY {
                    return false;
                }
                x += sf;
                y += sr;
            }
            true
        }
        _ => false,
    }
}

/// The square of a seat's king.
pub fn king_square(board: &Board, seat: u8) -> Option<usize> {
    let king = piece(KING, seat);
    board.iter().position(|&found| found == king)
}

/// Whether a seat's king is attacked.
pub fn in_check(board: &Board, seat: u8) -> bool {
    king_square(board, seat).is_some_and(|king| attacked(board, king, 1 - seat))
}

/// Whether `seat`'s king, on `king` before the move, is safe once `from` has moved to `to`.
/// The board is left as it was.
fn safe_after(board: &mut Board, seat: u8, from: usize, to: usize, king: usize) -> bool {
    let (moving, taken) = (board[from], board[to]);
    board[to] = moving;
    board[from] = EMPTY;
    let safe = !attacked(board, if from == king { to } else { king }, 1 - seat);
    board[from] = moving;
    board[to] = taken;
    safe
}

/// Whether `seat` may move the piece on `from` to `to`: it is its own, it moves that way, and its king is safe after.
pub fn is_legal(board: &mut Board, seat: u8, from: usize, to: usize) -> bool {
    if from >= 64 || to >= 64 || !owned(board[from], seat) || !reaches(board, from, to) {
        return false;
    }
    king_square(board, seat).is_some_and(|king| safe_after(board, seat, from, to, king))
}

/// Moves the piece on `from` to `to`, taking what stands there. A pawn on the far rank becomes a queen.
pub fn apply(board: &mut Board, from: usize, to: usize) {
    let moving = board[from];
    let seat = seat_of(moving);
    let far_rank = if seat == 0 { 7 } else { 0 };
    board[to] = if kind_of(moving) == PAWN && to / 8 == far_rank {
        piece(QUEEN, seat)
    } else {
        moving
    };
    board[from] = EMPTY;
}

/// Whether `seat` has any legal move.
pub fn has_legal_move(board: &mut Board, seat: u8) -> bool {
    let Some(king) = king_square(board, seat) else {
        return false;
    };
    for from in 0..64 {
        if !owned(board[from], seat) {
            continue;
        }
        for to in 0..64 {
            if reaches(board, from, to) && safe_after(board, seat, from, to, king) {
                return true;
            }
        }
    }
    false
}

/// Whether `seat` still has a piece that can force a mate: a queen, a rook or a pawn.
/// A lone bishop or knight cannot, so that side can no longer win.
pub fn can_mate(board: &Board, seat: u8) -> bool {
    board
        .iter()
        .any(|&found| owned(found, seat) && matches!(kind_of(found), QUEEN | ROOK | PAWN))
}

/// Where the game stands for the seat to move.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Standing {
    /// The game goes on.
    Play,
    /// The seat to move is mated: it loses.
    Mate,
    /// The seat to move has no legal move and is not in check: a draw.
    Stalemate,
    /// Neither seat can mate any more: a draw.
    Dead,
}

/// Where the game stands for `seat`, which is to move.
pub fn standing(board: &mut Board, seat: u8) -> Standing {
    if !has_legal_move(board, seat) {
        if in_check(board, seat) {
            Standing::Mate
        } else {
            Standing::Stalemate
        }
    } else if !can_mate(board, 0) && !can_mate(board, 1) {
        Standing::Dead
    } else {
        Standing::Play
    }
}

/// A match's start: the board, each seat's army as dealt, and the seat that moves first.
pub struct Deal {
    pub board: Board,
    /// For each seat: its queens (1 to 3) in the low two bits, its wildcard's index in `WILDCARDS` above them.
    pub armies: [u8; 2],
    pub first: u8,
}

/// Deals a match from 32 random bytes.
///
/// Each seat rolls its own queens and wildcard. The squares are safe by
/// construction: the two seats stand on six neighbouring files, three each,
/// never sharing one, so no file is contested; and since the two outer files
/// go to the same seat, a piece of one seat is never more than four files from
/// a piece of the other, while a diagonal from one seat's home ranks to the
/// other's spans at least five. Knights, pawns and kings cannot reach that far.
pub fn deal(seed: &[u8; 32]) -> Deal {
    let roll = |i: usize, sides: u16| (u16::from_le_bytes([seed[i], seed[i + 1]]) % sides) as u8;
    // The window of six files, the seat that takes its two outer files, and that seat's third file.
    let window = seed[9] % 3;
    let outer_seat = seed[11] & 1;
    let third = window + 1 + seed[10] % 4;
    let mut files = [[0u8; 3]; 2];
    files[outer_seat as usize] = [window, third, window + 5];
    let mut next = 0;
    for file in window + 1..window + 5 {
        if file != third {
            files[1 - outer_seat as usize][next] = file;
            next += 1;
        }
    }

    let mut board = [EMPTY; 64];
    let mut armies = [0u8; 2];
    for seat in 0..2u8 {
        let queens = 1 + roll(seat as usize * 4, MAX_QUEENS);
        let wildcard = roll(seat as usize * 4 + 2, WILDCARDS.len() as u16);
        armies[seat as usize] = queens | (wildcard << 2);

        // The seat's six squares: its back rank, then the rank in front of it.
        let (back, front) = if seat == 0 { (0u8, 1u8) } else { (7, 6) };
        let mut squares = [0u8; 6];
        for (i, file) in files[seat as usize].iter().enumerate() {
            squares[i] = back * 8 + file;
            squares[i + 3] = front * 8 + file;
        }
        let bytes = &seed[12 + seat as usize * 8..20 + seat as usize * 8];
        let mut free = squares.len();
        // A pawn starts on the front rank.
        if WILDCARDS[wildcard as usize] == PAWN {
            let pick = 3 + (bytes[0] % 3) as usize;
            board[squares[pick] as usize] = piece(PAWN, seat);
            free -= 1;
            squares.swap(pick, free);
        }
        let mut pieces = [EMPTY; 5];
        pieces[0] = KING;
        let mut count = 1;
        for _ in 0..queens {
            pieces[count] = QUEEN;
            count += 1;
        }
        if !matches!(WILDCARDS[wildcard as usize], EMPTY | PAWN) {
            pieces[count] = WILDCARDS[wildcard as usize];
            count += 1;
        }
        for (i, kind) in pieces[..count].iter().enumerate() {
            let pick = (bytes[i + 1] as usize) % free;
            board[squares[pick] as usize] = piece(*kind, seat);
            free -= 1;
            squares.swap(pick, free);
        }
    }
    Deal {
        board,
        armies,
        first: seed[8] & 1,
    }
}

/// Whether a move may be played as a match's first: it must not give check, so
/// that no match is won before both seats have seen the board.
pub fn opens(board: &Board, seat: u8, from: usize, to: usize) -> bool {
    let mut next = *board;
    apply(&mut next, from, to);
    !in_check(&next, 1 - seat)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The positions both rule engines are held to: board, seat to move, standing, legal moves.
    const POSITIONS: &str = include_str!("../../../clients/js/test/fixtures/queens-positions.txt");

    /// A board from its ranks, far rank first, as in chess notation: uppercase for seat 0.
    fn parse(ranks: &str) -> Board {
        let mut board = [EMPTY; 64];
        for (i, row) in ranks.split('/').enumerate() {
            let rank = 7 - i;
            let mut file = 0;
            for symbol in row.chars() {
                if let Some(empty) = symbol.to_digit(10) {
                    file += empty as usize;
                    continue;
                }
                let kind = match symbol.to_ascii_uppercase() {
                    'K' => KING,
                    'Q' => QUEEN,
                    'R' => ROOK,
                    'B' => BISHOP,
                    'N' => KNIGHT,
                    'P' => PAWN,
                    other => panic!("unknown piece {other}"),
                };
                board[rank * 8 + file] = piece(kind, u8::from(symbol.is_ascii_lowercase()));
                file += 1;
            }
            assert_eq!(file, 8, "rank {row} of {ranks}");
        }
        board
    }

    fn name(square: usize) -> String {
        format!("{}{}", (b'a' + (square % 8) as u8) as char, square / 8 + 1)
    }

    fn legal_moves(board: &mut Board, seat: u8) -> Vec<String> {
        let mut moves = Vec::new();
        for from in 0..64 {
            for to in 0..64 {
                if is_legal(board, seat, from, to) {
                    moves.push(format!("{}{}", name(from), name(to)));
                }
            }
        }
        moves
    }

    fn standing_name(board: &mut Board, seat: u8) -> &'static str {
        match standing(board, seat) {
            Standing::Mate => "mate",
            Standing::Stalemate => "stale",
            Standing::Dead => "dead",
            Standing::Play if in_check(board, seat) => "check",
            Standing::Play => "play",
        }
    }

    #[test]
    fn agrees_with_the_shared_positions() {
        let mut checked = 0;
        for line in POSITIONS.lines() {
            if line.is_empty() || line.starts_with('#') {
                continue;
            }
            let mut fields = line.split(' ');
            let mut board = parse(fields.next().unwrap());
            let seat: u8 = fields.next().unwrap().parse().unwrap();
            let expected = fields.next().unwrap();
            let moves: Vec<&str> = fields.filter(|field| *field != "-").collect();
            let before = board;
            assert_eq!(standing_name(&mut board, seat), expected, "{line}");
            assert_eq!(legal_moves(&mut board, seat), moves, "{line}");
            assert_eq!(
                has_legal_move(&mut board, seat),
                !moves.is_empty(),
                "{line}"
            );
            assert_eq!(
                board, before,
                "the checks leave the board as it was: {line}"
            );
            checked += 1;
        }
        assert!(checked >= 200, "only {checked} positions");
    }

    #[test]
    fn a_pawn_becomes_a_queen_on_the_far_rank() {
        let mut board = parse("8/P7/8/8/8/8/1p6/K6k");
        apply(&mut board, 48, 56);
        apply(&mut board, 9, 1);
        assert_eq!(board[56], piece(QUEEN, 0));
        assert_eq!(board[1], piece(QUEEN, 1));
        assert_eq!((board[48], board[9]), (EMPTY, EMPTY));
    }

    /// A stream of seeds: a tiny xorshift, so the test needs no hasher.
    fn seeds(count: usize) -> impl Iterator<Item = [u8; 32]> {
        let mut state = 0x9e37_79b9_7f4a_7c15u64;
        (0..count).map(move |_| {
            let mut seed = [0u8; 32];
            for chunk in seed.chunks_mut(8) {
                state ^= state << 13;
                state ^= state >> 7;
                state ^= state << 17;
                chunk.copy_from_slice(&state.to_le_bytes());
            }
            seed
        })
    }

    #[test]
    fn every_deal_starts_with_nothing_attacked() {
        let mut starts = std::collections::HashSet::new();
        let mut armies_seen = std::collections::HashSet::new();
        let mut firsts = [0u32; 2];
        for seed in seeds(5_000) {
            let Deal {
                mut board,
                armies,
                first,
            } = deal(&seed);
            assert!(first < 2);
            firsts[first as usize] += 1;
            // The first move cannot give check, and there is always one that does not.
            let mut quiet = false;
            for from in 0..64 {
                for to in 0..64 {
                    quiet |=
                        is_legal(&mut board, first, from, to) && opens(&board, first, from, to);
                }
            }
            assert!(quiet, "{seed:?}");
            for seat in 0..2u8 {
                let army = armies[seat as usize];
                let (queens, wildcard) = (army & 3, WILDCARDS[(army >> 2) as usize]);
                assert!((1..=3).contains(&queens));
                let count = |kind: u8| board.iter().filter(|&&p| p == piece(kind, seat)).count();
                assert_eq!(count(KING), 1);
                assert_eq!(count(QUEEN), queens as usize);
                for kind in [ROOK, BISHOP, KNIGHT, PAWN] {
                    assert_eq!(count(kind), usize::from(kind == wildcard), "{seed:?}");
                }
                // Its pieces stand on its own two home ranks, a pawn on the front one.
                let home = if seat == 0 { 0..16 } else { 48..64 };
                let front = if seat == 0 { 8..16 } else { 48..56 };
                for square in 0..64 {
                    if owned(board[square], seat) {
                        assert!(home.contains(&square), "{seed:?}");
                        if kind_of(board[square]) == PAWN {
                            assert!(front.contains(&square), "{seed:?}");
                        }
                        assert!(
                            !attacked(&board, square, 1 - seat),
                            "{seed:?}: {square} is attacked"
                        );
                    }
                }
                assert!(has_legal_move(&mut board, seat));
                armies_seen.insert((seat, army));
            }
            assert_eq!(standing(&mut board, first), Standing::Play);
            starts.insert(board);
        }
        // Every army comes up for both seats (3 queen counts × 5 wildcards), on squares that keep changing.
        assert_eq!(armies_seen.len(), 30);
        // Either seat moves first about as often.
        assert!(firsts[0].abs_diff(firsts[1]) < 300, "{firsts:?}");
        assert!(
            starts.len() > 3_500,
            "only {} different starts",
            starts.len()
        );
    }

    #[test]
    fn refuses_what_is_not_a_move() {
        let mut board = parse("7k/8/8/8/8/8/8/KQ6");
        assert!(!is_legal(&mut board, 0, 1, 1), "staying put");
        assert!(!is_legal(&mut board, 0, 1, 0), "taking its own king");
        assert!(!is_legal(&mut board, 1, 1, 9), "the other seat's piece");
        assert!(!is_legal(&mut board, 0, 2, 3), "an empty square");
        assert!(!is_legal(&mut board, 0, 1, 64), "off the board");
        assert!(!is_legal(&mut board, 0, 64, 1), "from off the board");
        assert!(is_legal(&mut board, 0, 1, 57));
    }
}
