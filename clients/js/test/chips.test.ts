import { describe, expect, test } from 'bun:test';

import {
  chestLamports,
  CHESTS,
  chipsToUsd,
  DEFAULT_CHESTS,
  discountOf,
  encodeSolPrice,
  onSale,
  priceProblem,
  readSolPrice,
  sellLamports,
  type SolPrice,
} from '../src';

// The program's vectors (`programs/solucky/src/utils.rs`, `reads_pyths_sol_price`): $60.00 ± $0.30, eight decimals.
const price: SolPrice = { price: 6_000_000_000n, conf: 30_000_000n, exponent: -8, publishTime: 1_000n };

describe('chips', () => {
  test('the chests: chips, cash and bonus, and their discounts', () => {
    expect(CHESTS.map((chest) => chest.chips)).toEqual([
      10n,
      100n,
      1_000n,
      10_000n,
      100_000n,
      1_000_000n,
      10_000_000n,
      50_000n,
      500_000n,
    ]);
    expect(CHESTS.every((chest) => chest.cash + chest.bonus === chest.chips)).toBe(true);
    expect(CHESTS.map(discountOf)).toEqual([0, 0, 10, 20, 30, 40, 50, 25, 35]);
    expect(chipsToUsd(10_000n)).toBe(100);
  });

  test('every chest but the 10,000,000 is on sale by default', () => {
    expect(CHESTS.map((chest) => onSale(DEFAULT_CHESTS, chest.id))).toEqual([
      true,
      true,
      true,
      true,
      true,
      true,
      false,
      true,
      true,
    ]);
  });

  test('reads a price update like the program', () => {
    const data = encodeSolPrice(price);
    expect(readSolPrice(data)).toEqual(price);
    expect(readSolPrice(data.subarray(0, 100))).toBeNull();
    const partial = data.slice();
    partial[40] = 0;
    expect(readSolPrice(partial)).toBeNull();
    const otherFeed = data.slice();
    otherFeed[41] = otherFeed[41]! ^ 1;
    expect(readSolPrice(otherFeed)).toBeNull();
  });

  test('trades only at a fresh, narrow price', () => {
    expect(priceProblem(price, 1_120n)).toBeNull();
    expect(priceProblem(price, 1_121n)).toBe('stale');
    expect(priceProblem({ ...price, conf: 120_000_000n }, 1_000n)).toBeNull();
    expect(priceProblem({ ...price, conf: 120_000_001n }, 1_000n)).toBe('uncertain');
  });

  test('costs and pays like the program', () => {
    // Ten chips at the bid of $59.70, rounded up.
    expect(chestLamports(CHESTS[0]!, price)).toBe(1_675_042n);
    // The 10M chest charges its 5,000,000 cash chips: $50,000.
    expect(chestLamports(CHESTS[6]!, price)).toBe(837_520_938_024n);
    // The 50,000 and the 500,000, as the program's tests charge them.
    expect(chestLamports(CHESTS[7]!, price)).toBe(6_281_407_036n);
    expect(chestLamports(CHESTS[8]!, price)).toBe(54_438_860_972n);
    // A hundred chips sold: 90 cents at the ask of $60.30, rounded down.
    expect(sellLamports(100n, price)).toBe(14_925_373n);
  });
});
