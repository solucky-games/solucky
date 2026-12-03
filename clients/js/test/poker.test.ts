import { describe, expect, it } from 'vitest';

import { chipsOf, lamportsOfChips, POKER, prizeSplit, prizesPayable } from '../src';

const SOL = 1_000_000_000n;

describe('poker', () => {
  it('is game kind 6, and a chip is 0.0001 SOL', () => {
    expect(POKER).toBe(6);
    expect(chipsOf(SOL)).toBe(10_000);
    expect(lamportsOfChips(10_000)).toBe(SOL);
  });

  // The same numbers as the program's tests (programs/solucky/tests/solucky.rs, `poker_tables`).
  it('splits a pot like the program', () => {
    const terms = { royaltyBps: 1_000, payoutBps: [6_000, 3_000, 1_000] };
    const four = prizeSplit(2n * SOL, 500, terms, 4);
    expect(four.fee).toBe(SOL / 10n);
    expect(four.royalty).toBe(SOL / 5n);
    expect(four.prize).toBe((17n * SOL) / 10n);
    expect(four.payouts).toEqual([(four.prize * 6n) / 10n, (four.prize * 3n) / 10n, four.prize / 10n]);

    // Two players: the third share goes to first place.
    const two = prizeSplit(SOL, 500, terms, 2);
    expect(two.payouts).toEqual([(two.prize * 7n) / 10n, (two.prize * 3n) / 10n]);

    // Rounding leaves its lamports to first place.
    const odd = prizeSplit(1_000_003n, 0, { royaltyBps: 0, payoutBps: [5_000, 5_000, 0] }, 3);
    expect(odd.payouts).toEqual([500_002n, 500_001n]);
  });

  it('refuses prizes too small to pay', () => {
    const small = { minBuyIn: SOL / 10n, royaltyBps: 1_000 };
    expect(prizesPayable({ ...small, payoutBps: [9_900, 50, 50] }, 500)).toBe(false);
    expect(prizesPayable({ ...small, payoutBps: [10_000, 0, 0] }, 500)).toBe(true);
  });
});
