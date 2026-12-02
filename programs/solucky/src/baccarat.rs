//! Baccarat's rules (punto banco), pure: the cards a random seed deals, the
//! hands' totals and who wins, and what the house takes. `deal_table` uses
//! them on-chain; tests and clients can replay any deal.

use crate::{
    constants::{BANKER_COMMISSION_BPS, BPS_DENOMINATOR, NO_CARD},
    state::Outcome,
};

/// A dealt hand: the Player's and the Banker's cards (`NO_CARD` for a third
/// card not drawn) and the outcome.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Deal {
    pub player: [u8; 3],
    pub banker: [u8; 3],
    pub outcome: Outcome,
}

/// Card `k` of a deal, 0 to 51, from 4 bytes of the seed: an endless shoe.
/// The `% 52` bias is about 1e-8.
fn card(randomness: &[u8; 32], k: usize) -> u8 {
    let bytes = [
        randomness[4 * k],
        randomness[4 * k + 1],
        randomness[4 * k + 2],
        randomness[4 * k + 3],
    ];
    (u32::from_le_bytes(bytes) % 52) as u8
}

/// A card's points: the ace 1, two to nine their number, tens and faces 0.
pub fn value(card: u8) -> u8 {
    let rank = card % 13;
    if rank >= 9 {
        0
    } else {
        rank + 1
    }
}

/// A hand's total: its points, last digit only.
pub fn total(cards: &[u8; 3]) -> u8 {
    cards
        .iter()
        .filter(|&&card| card != NO_CARD)
        .map(|&card| value(card))
        .sum::<u8>()
        % 10
}

/// Whether the Banker draws a third card on `total`, after the Player drew
/// one worth `third` points (`None` when the Player stood).
fn banker_draws(total: u8, third: Option<u8>) -> bool {
    match third {
        None => total <= 5,
        Some(p) => match total {
            0..=2 => true,
            3 => p != 8,
            4 => (2..=7).contains(&p),
            5 => (4..=7).contains(&p),
            6 => (6..=7).contains(&p),
            _ => false,
        },
    }
}

/// Deals a hand from a seed: Player, Banker, Player, Banker, then the third
/// cards by the tableau. A natural 8 or 9 on either side ends the deal.
pub fn deal(randomness: &[u8; 32]) -> Deal {
    let mut player = [card(randomness, 0), card(randomness, 2), NO_CARD];
    let mut banker = [card(randomness, 1), card(randomness, 3), NO_CARD];
    let mut next = 4;
    let natural = total(&player) >= 8 || total(&banker) >= 8;
    if !natural {
        let mut third = None;
        if total(&player) <= 5 {
            player[2] = card(randomness, next);
            third = Some(value(player[2]));
            next += 1;
        }
        if banker_draws(total(&banker), third) {
            banker[2] = card(randomness, next);
        }
    }
    let outcome = match total(&player).cmp(&total(&banker)) {
        std::cmp::Ordering::Greater => Outcome::Player,
        std::cmp::Ordering::Less => Outcome::Banker,
        std::cmp::Ordering::Equal => Outcome::Tie,
    };
    Deal {
        player,
        banker,
        outcome,
    }
}

/// The casino's 5% of a Banker win: of the stake won, rounded down.
pub fn commission_for(stake: u64) -> u64 {
    // bps <= 10_000, so the result always fits in a u64.
    (u128::from(stake) * u128::from(BANKER_COMMISSION_BPS) / BPS_DENOMINATOR) as u64
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A seed that deals these cards in order (each `c` as its 4 bytes).
    fn seed(cards: &[u8]) -> [u8; 32] {
        let mut seed = [0u8; 32];
        for (k, &c) in cards.iter().enumerate() {
            seed[4 * k..4 * k + 4].copy_from_slice(&u32::from(c).to_le_bytes());
        }
        seed
    }

    // Ranks from the ace: card `rank - 1` is that rank of spades.
    const A: u8 = 0;
    const TWO: u8 = 1;
    const THREE: u8 = 2;
    const FOUR: u8 = 3;
    const FIVE: u8 = 4;
    const SEVEN: u8 = 6;
    const EIGHT: u8 = 7;
    const NINE: u8 = 8;
    const TEN: u8 = 9;
    const KING: u8 = 12;

    #[test]
    fn cards_count_their_points() {
        assert_eq!(value(A), 1);
        assert_eq!(value(NINE), 9);
        assert_eq!(value(TEN), 0);
        assert_eq!(value(KING), 0);
        // Suits do not count: the queen of clubs is 0, the seven of hearts 7.
        assert_eq!(value(13 * 3 + 11), 0);
        assert_eq!(value(13 + SEVEN), 7);
        assert_eq!(total(&[SEVEN, EIGHT, NO_CARD]), 5);
        assert_eq!(total(&[NINE, NINE, NINE]), 7);
    }

    #[test]
    fn a_natural_stands() {
        // Player 4 + 4 = 8: nobody draws, even on a Banker 0.
        let hand = deal(&seed(&[FOUR, TEN, FOUR, KING, A, A]));
        assert_eq!(hand.player, [FOUR, FOUR, NO_CARD]);
        assert_eq!(hand.banker, [TEN, KING, NO_CARD]);
        assert_eq!(hand.outcome, Outcome::Player);
        // Banker 9 against a Player 0.
        let hand = deal(&seed(&[TEN, NINE, KING, TEN, A, A]));
        assert_eq!(hand.player[2], NO_CARD);
        assert_eq!(hand.outcome, Outcome::Banker);
    }

    #[test]
    fn the_player_draws_on_five_or_less() {
        // Player 5 draws; Banker 7 stands.
        let hand = deal(&seed(&[TWO, SEVEN, THREE, KING, A, A]));
        assert_eq!(hand.player, [TWO, THREE, A]);
        assert_eq!(hand.banker, [SEVEN, KING, NO_CARD]);
        assert_eq!(hand.outcome, Outcome::Banker);
        // Player 6 stands; Banker 5 then draws as if alone.
        let hand = deal(&seed(&[THREE, FIVE, THREE, KING, A, A]));
        assert_eq!(hand.player, [THREE, THREE, NO_CARD]);
        assert_eq!(hand.banker, [FIVE, KING, A]);
        assert_eq!(hand.outcome, Outcome::Tie);
    }

    #[test]
    fn the_banker_follows_the_tableau() {
        // (Banker total, Player's third card's points, draws?)
        let rows = [
            (2, 8, true),
            (3, 8, false),
            (3, 9, true),
            (4, 1, false),
            (4, 2, true),
            (4, 7, true),
            (4, 8, false),
            (5, 3, false),
            (5, 4, true),
            (5, 7, true),
            (5, 8, false),
            (6, 5, false),
            (6, 6, true),
            (6, 7, true),
            (6, 8, false),
            (7, 6, false),
        ];
        for (banker, third, draws) in rows {
            assert_eq!(
                banker_draws(banker, Some(third)),
                draws,
                "banker {banker}, third {third}"
            );
            // Played out: Player 0 (ten, king) draws `third`; the Banker holds `banker` with a ten.
            let third_card = if third == 0 { TEN } else { third - 1 };
            let banker_card = if banker == 0 { KING } else { banker - 1 };
            let hand = deal(&seed(&[TEN, banker_card, KING, TEN, third_card, A]));
            assert_eq!(hand.player[2], third_card);
            assert_eq!(
                hand.banker[2] != NO_CARD,
                draws,
                "banker {banker}, third {third}"
            );
        }
        assert!(banker_draws(5, None));
        assert!(!banker_draws(6, None));
    }

    #[test]
    fn every_seed_deals_real_cards() {
        for byte in [0u8, 1, 51, 52, 0x7f, 0xff] {
            let hand = deal(&[byte; 32]);
            for card in hand.player.iter().chain(&hand.banker) {
                assert!(*card < 52 || *card == NO_CARD);
            }
        }
    }

    #[test]
    fn the_commission_is_five_percent_rounded_down() {
        assert_eq!(commission_for(2_000_000), 100_000);
        assert_eq!(commission_for(19), 0);
        assert_eq!(commission_for(u64::MAX), u64::MAX / 20);
    }
}
