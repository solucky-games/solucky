use anchor_lang::{prelude::*, solana_program::program_memory::sol_memmove};

use crate::{
    constants::{
        BPS_DENOMINATOR, DAILY, DAY_SECONDS, HOURLY, HOUR_SECONDS, MINUTE_SECONDS, NO_COUNTRY,
        POCKETS, ROULETTE, ROULETTE_WINNER_SHARE_BPS, WEEKLY_SHARE_BPS, WINNER_SHARE_BPS,
    },
    error::SoluckyError,
};

/// Length of a round's period in seconds, or `None` for Guess.
pub fn period_seconds(kind: u8) -> Option<i64> {
    match kind {
        DAILY => Some(DAY_SECONDS),
        HOURLY => Some(HOUR_SECONDS),
        ROULETTE => Some(MINUTE_SECONDS),
        _ => None,
    }
}

/// Period of a Unix timestamp: days, hours or minutes since the epoch (UTC).
pub fn period_of(unix_timestamp: i64, seconds: i64) -> Result<u32> {
    require!(unix_timestamp >= 0, SoluckyError::WrongRound);
    u32::try_from(unix_timestamp / seconds).map_err(|_| error!(SoluckyError::Overflow))
}

/// Two uppercase ASCII letters, or `[0, 0]` for a private country.
pub fn is_valid_country(country: &[u8; 2]) -> bool {
    *country == NO_COUNTRY || country.iter().all(u8::is_ascii_uppercase)
}

/// `bps` basis points of `amount`, rounded down.
pub fn share(amount: u64, bps: u16) -> u64 {
    // bps <= 10_000, so the result always fits in a u64.
    (u128::from(amount) * u128::from(bps) / BPS_DENOMINATOR) as u64
}

/// What is left of a pot for the winners, after the house's fee and the
/// creator's royalty.
pub fn prize_of(pot: u64, fee_bps: u16, royalty_bps: u16) -> (u64, u64, u64) {
    let fee = fee_for(pot, fee_bps);
    let royalty = share(pot, royalty_bps);
    // The fee is at most 20% and the royalty 30%: half the pot or more is left.
    (pot - fee - royalty, royalty, fee)
}

/// House fee for a pot, rounded down.
pub fn fee_for(pot: u64, fee_bps: u16) -> u64 {
    share(pot, fee_bps)
}

/// The winner's 80% of a pot, rounded down.
pub fn payout_for(pot: u64) -> u64 {
    share(pot, WINNER_SHARE_BPS)
}

/// The 50% of a roulette round's bets that its winners share, rounded down.
pub fn roulette_payout_for(pot: u64) -> u64 {
    share(pot, ROULETTE_WINNER_SHARE_BPS)
}

/// The 90% of the weekly pot a weekend draw pays when it hits, rounded down.
pub fn weekly_for(carry: u64) -> u64 {
    share(carry, WEEKLY_SHARE_BPS)
}

const DAY_MINUTES: u32 = 1_440;

/// Roulette rounds (minutes since the epoch) left in the weekend, this one
/// included, or `None` from Monday to Friday (UTC). A weekend draw hits the
/// weekly pot with one chance in this many, so every minute of the weekend
/// is as likely and Sunday's last one is certain.
pub fn weekend_minutes_left(period: u32) -> Option<u32> {
    let minute = period % DAY_MINUTES;
    // Day 0 was a Thursday; 0 is Sunday here.
    match (period / DAY_MINUTES + 4) % 7 {
        6 => Some(2 * DAY_MINUTES - minute),
        0 => Some(DAY_MINUTES - minute),
        _ => None,
    }
}

/// Bytes of a roulette round's board, after the round's fields.
pub const BOARD_LEN: usize = POCKETS * 12 + 16;

/// A roulette round's board: for each number, the highest stake a player has
/// on it (u64 LE) and how many players have exactly that (u32 LE); then,
/// set by the draw, the winners, how many of them were paid, and the share
/// of the weekly pot each one gets.
pub struct Board<T>(pub T);

impl<T: AsRef<[u8]>> Board<T> {
    fn u32_at(&self, at: usize) -> u32 {
        u32::from_le_bytes(self.0.as_ref()[at..at + 4].try_into().unwrap())
    }

    fn u64_at(&self, at: usize) -> u64 {
        u64::from_le_bytes(self.0.as_ref()[at..at + 8].try_into().unwrap())
    }

    pub fn top(&self, n: usize) -> u64 {
        self.u64_at(n * 8)
    }

    pub fn ties(&self, n: usize) -> u32 {
        self.u32_at(POCKETS * 8 + n * 4)
    }

    pub fn winners(&self) -> u32 {
        self.u32_at(POCKETS * 12)
    }

    pub fn claimed(&self) -> u32 {
        self.u32_at(POCKETS * 12 + 4)
    }

    pub fn weekly(&self) -> u64 {
        self.u64_at(POCKETS * 12 + 8)
    }

    /// The number with a stake closest to `target` around the wheel; a tie
    /// goes to the number before `target`. `None` on an empty board.
    pub fn closest(&self, target: u32) -> Option<u32> {
        let target = target as usize;
        (0..=POCKETS / 2)
            .flat_map(|d| [(target + POCKETS - d) % POCKETS, (target + d) % POCKETS])
            .find(|&n| self.top(n) > 0)
            .map(|n| n as u32)
    }
}

impl<T: AsRef<[u8]> + AsMut<[u8]>> Board<T> {
    fn put(&mut self, at: usize, bytes: &[u8]) {
        self.0.as_mut()[at..at + bytes.len()].copy_from_slice(bytes);
    }

    /// A player's stake on `n` went up to `stake`.
    pub fn raise(&mut self, n: usize, stake: u64) {
        let top = self.top(n);
        if stake > top {
            self.put(n * 8, &stake.to_le_bytes());
            self.put(POCKETS * 8 + n * 4, &1u32.to_le_bytes());
        } else if stake == top {
            let ties = self.ties(n) + 1;
            self.put(POCKETS * 8 + n * 4, &ties.to_le_bytes());
        }
    }

    pub fn set_winners(&mut self, winners: u32, weekly: u64) {
        self.put(POCKETS * 12, &winners.to_le_bytes());
        self.put(POCKETS * 12 + 8, &weekly.to_le_bytes());
    }

    pub fn set_claimed(&mut self, claimed: u32) {
        self.put(POCKETS * 12 + 4, &claimed.to_le_bytes());
    }
}

const NUMBER_LEN: usize = 4;

fn number(bytes: &[u8; NUMBER_LEN]) -> u32 {
    u32::from_le_bytes(*bytes)
}

/// Inserts `n` into a lottery round's sorted numbers. `tail` holds them as
/// u32 LE plus 4 free bytes at the end; numbers are unique.
pub fn insert_sorted(tail: &mut [u8], n: u32) {
    insert_many_sorted(tail, &[n]);
}

/// Merges `new`, sorted and unique, into a lottery round's sorted numbers.
/// `tail` holds them as u32 LE plus 4 free bytes per new number at the end;
/// none of `new` is in the list yet. Each number in the list moves once, so
/// a batch costs about what a single insert does.
pub fn insert_many_sorted(tail: &mut [u8], new: &[u32]) {
    // The numbers before `end` have not moved yet.
    let mut end = tail.len() - new.len() * NUMBER_LEN;
    for (j, &n) in new.iter().enumerate().rev() {
        let (numbers, _) = tail[..end].as_chunks::<NUMBER_LEN>();
        let at = numbers.partition_point(|x| number(x) < n) * NUMBER_LEN;
        // `n` and the `j` smaller new numbers go before the ones from `at`.
        let shift = (j + 1) * NUMBER_LEN;
        let ptr = tail.as_mut_ptr();
        // SAFETY: `at..end` and `at + shift..end + shift` both lie inside
        // `tail`, since `end + shift` never passes its length. The syscall is
        // far cheaper on-chain than a byte loop over a long list.
        unsafe { sol_memmove(ptr.add(at + shift), ptr.add(at), end - at) };
        tail[at + shift - NUMBER_LEN..at + shift].copy_from_slice(&n.to_le_bytes());
        end = at;
    }
}

/// The number in a sorted tail closest to `target`; a tie goes to the lower
/// number. `None` when the tail is empty.
///
/// With `ring`, the numbers sit around a wheel of `ring` pockets (0 to
/// `ring - 1`, all numbers below `ring`): the distance wraps, so the last
/// pocket is next to 0, and a tie goes to the number before `target`.
pub fn closest(tail: &[u8], target: u32, ring: Option<u32>) -> Option<u32> {
    let (numbers, _) = tail.as_chunks::<NUMBER_LEN>();
    let at = numbers.partition_point(|x| number(x) < target);
    let mut above = numbers.get(at).map(number);
    let mut below = at.checked_sub(1).map(|i| number(&numbers[i]));
    if ring.is_some() {
        below = below.or_else(|| numbers.last().map(number));
        above = above.or_else(|| numbers.first().map(number));
    }
    // Steps from `from` up to `to`; on a wheel, going round past the top.
    // Every number and `target` are below a ring, so this cannot overflow.
    let steps = |from: u32, to: u32| match ring {
        Some(size) => (to + size - from) % size,
        None => to - from,
    };
    match (below, above) {
        (Some(b), Some(a)) => Some(if steps(b, target) <= steps(target, a) {
            b
        } else {
            a
        }),
        (b, a) => b.or(a),
    }
}

/// Checks a batch of guesses. `checked` guesses were already wrong, so the
/// number is one of the `max_number + 1 - checked` numbers left, each equally
/// likely; the batch holds `sealed - checked` of them. Returns the purchase
/// index of the guess that found it, if any.
pub fn guess_outcome(x: u64, checked: u32, sealed: u32, max_number: u32) -> Option<u32> {
    let left = u64::from(max_number) + 1 - u64::from(checked);
    let r = x % left;
    // r < sealed - checked <= u32::MAX, so the index fits.
    (r < u64::from(sealed - checked)).then(|| checked + r as u32)
}

const SLOT_HASH_ENTRY_LEN: usize = 8 + 32;

/// Finds the hash of the first produced slot at or after `target` in the raw
/// data of the SlotHashes sysvar (a u64 length, then `(slot, hash)` pairs
/// sorted from newest to oldest).
///
/// Returns `None` when no slot at or after `target` was recorded yet, or when
/// `target` is older than the oldest recorded slot: the sysvar can no longer
/// prove which slot came first, so the answer would not be deterministic.
pub fn find_slot_hash(data: &[u8], target: u64) -> Option<(u64, [u8; 32])> {
    let len = usize::try_from(u64::from_le_bytes(data.get(..8)?.try_into().ok()?)).ok()?;
    let (entries, _) = data.get(8..)?.as_chunks::<SLOT_HASH_ENTRY_LEN>();

    let mut found = None;
    let mut reaches_target = false;
    for entry in entries.iter().take(len) {
        let slot = u64::from_le_bytes(entry[..8].try_into().ok()?);
        if slot < target {
            reaches_target = true;
            break;
        }
        found = Some((slot, entry[8..].try_into().ok()?));
        if slot == target {
            reaches_target = true;
            break;
        }
    }
    found.filter(|_| reaches_target)
}

/// True when the SlotHashes data proves that `target` can never be drawn:
/// its oldest recorded slot is already newer than `target`.
pub fn slot_hash_expired(data: &[u8], target: u64) -> bool {
    let Some(len) = data
        .get(..8)
        .and_then(|bytes| bytes.try_into().ok())
        .map(u64::from_le_bytes)
        .and_then(|len| usize::try_from(len).ok())
    else {
        return false;
    };
    let Some(entries) = data.get(8..) else {
        return false;
    };
    let (entries, _) = entries.as_chunks::<SLOT_HASH_ENTRY_LEN>();
    entries
        .get(..len.min(entries.len()))
        .and_then(<[_]>::last)
        .map(|oldest| u64::from_le_bytes(oldest[..8].try_into().unwrap()))
        .is_some_and(|oldest| oldest > target)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn slot_hashes(entries: &[(u64, u8)]) -> Vec<u8> {
        let mut data = (entries.len() as u64).to_le_bytes().to_vec();
        for (slot, fill) in entries {
            data.extend_from_slice(&slot.to_le_bytes());
            data.extend_from_slice(&[*fill; 32]);
        }
        data
    }

    fn tail(numbers: &[u32]) -> Vec<u8> {
        numbers.iter().flat_map(|n| n.to_le_bytes()).collect()
    }

    #[test]
    fn periods_count_utc_days_and_hours() {
        assert_eq!(period_of(0, DAY_SECONDS).unwrap(), 0);
        assert_eq!(period_of(86_399, DAY_SECONDS).unwrap(), 0);
        assert_eq!(period_of(86_400, DAY_SECONDS).unwrap(), 1);
        assert_eq!(period_of(3_599, HOUR_SECONDS).unwrap(), 0);
        assert_eq!(period_of(86_400, HOUR_SECONDS).unwrap(), 24);
        assert!(period_of(-1, DAY_SECONDS).is_err());
        assert_eq!(period_seconds(crate::constants::GUESS), None);
    }

    #[test]
    fn inserts_keep_the_numbers_sorted() {
        let mut data = Vec::new();
        for n in [50, 7, 21_000_000, 0, 8] {
            data.extend_from_slice(&[0; NUMBER_LEN]);
            insert_sorted(&mut data, n);
        }
        assert_eq!(data, tail(&[0, 7, 8, 50, 21_000_000]));
    }

    #[test]
    fn batches_merge_into_the_sorted_numbers() {
        let mut data = tail(&[10, 30]);
        data.extend_from_slice(&[0; 3 * NUMBER_LEN]);
        insert_many_sorted(&mut data, &[5, 20, 40]);
        assert_eq!(data, tail(&[5, 10, 20, 30, 40]));

        let mut data = vec![0; 2 * NUMBER_LEN];
        insert_many_sorted(&mut data, &[1, 2]);
        assert_eq!(data, tail(&[1, 2]));

        let mut data = tail(&[100]);
        data.extend_from_slice(&[0; 2 * NUMBER_LEN]);
        insert_many_sorted(&mut data, &[1, 2]);
        assert_eq!(data, tail(&[1, 2, 100]));

        let mut data = tail(&[0, 7, u32::MAX]);
        data.extend_from_slice(&[0; 4 * NUMBER_LEN]);
        insert_many_sorted(&mut data, &[3, 4, 8, 9]);
        assert_eq!(data, tail(&[0, 3, 4, 7, 8, 9, u32::MAX]));
    }

    #[test]
    fn closest_number_wins_and_ties_go_low() {
        let numbers = tail(&[10, 20, 40]);
        assert_eq!(closest(&numbers, 0, None), Some(10));
        assert_eq!(closest(&numbers, 10, None), Some(10));
        assert_eq!(closest(&numbers, 14, None), Some(10));
        assert_eq!(closest(&numbers, 15, None), Some(10));
        assert_eq!(closest(&numbers, 16, None), Some(20));
        assert_eq!(closest(&numbers, 30, None), Some(20));
        assert_eq!(closest(&numbers, 31, None), Some(40));
        assert_eq!(closest(&numbers, u32::MAX, None), Some(40));
        assert_eq!(closest(&tail(&[5]), 1_000, None), Some(5));
        assert_eq!(closest(&[], 1, None), None);
    }

    #[test]
    fn on_a_wheel_the_distance_wraps() {
        let ring = Some(100);
        // Past the top: 98 is 3 steps from 1, 8 from 90.
        assert_eq!(closest(&tail(&[1, 90]), 98, ring), Some(1));
        assert_eq!(closest(&tail(&[1, 90]), 98, None), Some(90));
        // Below the bottom: 0 is 1 step from 99, 5 from 5.
        assert_eq!(closest(&tail(&[5, 99]), 0, ring), Some(99));
        // A tie across the top goes to the number before the target.
        assert_eq!(closest(&tail(&[1, 99]), 0, ring), Some(99));
        assert_eq!(closest(&tail(&[10, 20]), 15, ring), Some(10));
        // Exact hits, and a lone number wins from anywhere.
        assert_eq!(closest(&tail(&[10, 50]), 50, ring), Some(50));
        assert_eq!(closest(&tail(&[42, 60]), 42, ring), Some(42));
        assert_eq!(closest(&tail(&[42]), 7, ring), Some(42));
        assert_eq!(closest(&tail(&[42]), 42, ring), Some(42));
        assert_eq!(closest(&tail(&[10, 20]), 95, ring), Some(10));
        assert_eq!(closest(&[], 1, ring), None);
    }

    #[test]
    fn guesses_hit_with_batch_over_numbers_left() {
        // 11 numbers, 3 already wrong: 8 left, 2 in the batch.
        assert_eq!(guess_outcome(0, 3, 5, 10), Some(3));
        assert_eq!(guess_outcome(1, 3, 5, 10), Some(4));
        assert_eq!(guess_outcome(2, 3, 5, 10), None);
        assert_eq!(guess_outcome(8, 3, 5, 10), Some(3));
        // Every number left is in the batch: a sure hit.
        assert_eq!(guess_outcome(u64::MAX, 9, 11, 10), Some(10));
        assert_eq!(guess_outcome(u64::MAX, 0, 1, 21_000_000), None);
    }

    #[test]
    fn country_codes() {
        assert!(is_valid_country(b"ES"));
        assert!(is_valid_country(&NO_COUNTRY));
        assert!(!is_valid_country(b"es"));
        assert!(!is_valid_country(&[b'E', 0]));
        assert!(!is_valid_country(b"1A"));
    }

    #[test]
    fn shares_round_down() {
        assert_eq!(fee_for(1_000, 500), 50);
        assert_eq!(fee_for(999, 1), 0);
        assert_eq!(fee_for(u64::MAX, 1_000), u64::MAX / 10);
        assert_eq!(payout_for(1_000), 800);
        assert_eq!(payout_for(9), 7);
        assert_eq!(payout_for(u64::MAX), u64::MAX / 10 * 8 + 4);
        assert_eq!(roulette_payout_for(1_001), 500);
        assert_eq!(weekly_for(1_000), 900);
        assert_eq!(weekly_for(9), 8);
        assert_eq!(weekly_for(0), 0);
    }

    #[test]
    fn finds_the_target_slot() {
        let data = slot_hashes(&[(105, 5), (104, 4), (103, 3), (101, 1)]);
        assert_eq!(find_slot_hash(&data, 103), Some((103, [3; 32])));
        assert_eq!(find_slot_hash(&data, 101), Some((101, [1; 32])));
    }

    #[test]
    fn skips_to_the_next_produced_slot() {
        let data = slot_hashes(&[(105, 5), (104, 4), (101, 1)]);
        assert_eq!(find_slot_hash(&data, 102), Some((104, [4; 32])));
    }

    #[test]
    fn target_not_reached_yet() {
        let data = slot_hashes(&[(105, 5), (104, 4)]);
        assert_eq!(find_slot_hash(&data, 106), None);
    }

    #[test]
    fn target_out_of_window() {
        let data = slot_hashes(&[(105, 5), (104, 4)]);
        assert_eq!(find_slot_hash(&data, 100), None);
    }

    #[test]
    fn malformed_data() {
        assert_eq!(find_slot_hash(&[], 1), None);
        assert_eq!(find_slot_hash(&[1, 0, 0], 1), None);
        assert!(!slot_hash_expired(&[], 1));
        assert!(!slot_hash_expired(&[1, 0, 0], 1));
    }

    #[test]
    fn expiry_needs_proof() {
        let data = slot_hashes(&[(105, 5), (104, 4), (101, 1)]);
        // Still readable, or not produced yet: no expiry.
        assert!(!slot_hash_expired(&data, 101));
        assert!(!slot_hash_expired(&data, 103));
        assert!(!slot_hash_expired(&data, 200));
        // The oldest recorded slot is newer than the target: gone for good.
        assert!(slot_hash_expired(&data, 100));
        assert_eq!(find_slot_hash(&data, 100), None);
    }

    #[test]
    fn the_weekend_is_saturday_and_sunday_utc() {
        // 2026-12-05 is a Saturday: day 20_792 since the epoch.
        let saturday = 20_792 * DAY_MINUTES;
        assert_eq!(weekend_minutes_left(saturday - 1), None);
        assert_eq!(weekend_minutes_left(saturday), Some(2_880));
        assert_eq!(weekend_minutes_left(saturday + DAY_MINUTES), Some(1_440));
        assert_eq!(
            weekend_minutes_left(saturday + 2 * DAY_MINUTES - 1),
            Some(1)
        );
        assert_eq!(weekend_minutes_left(saturday + 2 * DAY_MINUTES), None);
    }

    #[test]
    fn the_board_keeps_the_top_stake_and_its_ties() {
        let mut board = Board(vec![0u8; BOARD_LEN]);
        assert_eq!(board.closest(5), None);
        board.raise(10, 5);
        board.raise(10, 5);
        board.raise(10, 3);
        assert_eq!((board.top(10), board.ties(10)), (5, 2));
        board.raise(10, 8);
        assert_eq!((board.top(10), board.ties(10)), (8, 1));
        board.raise(90, 1);
        // Around the wheel: 0 is 10 from both, the one before it wins.
        assert_eq!(board.closest(0), Some(90));
        assert_eq!(board.closest(1), Some(10));
        assert_eq!(board.closest(50), Some(10));
        assert_eq!(board.closest(51), Some(90));
        assert_eq!(board.closest(90), Some(90));
        board.set_winners(2, 7);
        board.set_claimed(1);
        assert_eq!(
            (board.winners(), board.claimed(), board.weekly()),
            (2, 1, 7)
        );
    }
}
