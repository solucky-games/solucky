import { describe, expect, it } from 'vitest';

import { POKER, prizeSplit } from '../src';

const CHIPS = 1_000_000_000n;

describe('poker', () => {
  it('is game kind 6', () => {
    expect(POKER).toBe(6);
  });

  // The same numbers as the program's tests (programs/solucky/tests/solucky.rs, `poker_tables`).
  it('splits a pot like the program', () => {
    const terms = { royaltyBps: 1_000, payoutBps: [6_000, 3_000, 1_000] };
    const four = prizeSplit(2n * CHIPS, 500, terms, 4);
    expect(four.fee).toBe(CHIPS / 10n);
    expect(four.royalty).toBe(CHIPS / 5n);
    expect(four.prize).toBe((17n * CHIPS) / 10n);
    expect(four.payouts).toEqual([(four.prize * 6n) / 10n, (four.prize * 3n) / 10n, four.prize / 10n]);

    // Two players: the third share goes to first place.
    const two = prizeSplit(CHIPS, 500, terms, 2);
    expect(two.payouts).toEqual([(two.prize * 7n) / 10n, (two.prize * 3n) / 10n]);

    // Rounding leaves its chips to first place.
    const odd = prizeSplit(1_000_003n, 0, { royaltyBps: 0, payoutBps: [5_000, 5_000, 0] }, 3);
    expect(odd.payouts).toEqual([500_002n, 500_001n]);
  });
});
