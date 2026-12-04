import { describe, expect, it } from 'vitest';

import { BLACKJACK, potSplit, sideOf } from '../src';

const SOL = 1_000_000_000n;

describe('blackjack', () => {
  it('is game kind 7, and the first side has the first seats', () => {
    expect(BLACKJACK).toBe(7);
    expect([0, 1, 2, 3].map((seat) => sideOf(seat, [3, 1]))).toEqual([0, 0, 0, 1]);
  });

  // The same numbers as the program's tests (programs/solucky/tests/solucky.rs, `blackjack_tables`).
  it('splits a pot like the program: 80% to the winners, 10% to the creator, 10% to the house', () => {
    expect(potSplit(2n * SOL, 1_000, 1)).toEqual({
      fee: SOL / 5n,
      royalty: SOL / 5n,
      prize: (8n * SOL) / 5n,
      payout: (8n * SOL) / 5n,
      dust: 0n,
    });
    // Three winners of four entries: what rounding leaves goes to the first.
    const three = potSplit(4n * SOL, 1_000, 3);
    expect(three.payout * 3n + three.dust).toBe(three.prize);
    expect(three.dust).toBe(2n);
  });
});
