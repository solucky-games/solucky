import { CHESTS } from '@solucky/client';
import { describe, expect, it } from 'vitest';

import {
  CHEST_MIX,
  CHIP_THEMES,
  chipFace,
  DENOMINATIONS,
  formatChipsUsd,
  THEME_CHIPS,
  toChips,
} from '../app/utils/chips';

describe('chips', () => {
  it('gives every cashier theme a look for every denomination, each its own', () => {
    for (const theme of CHIP_THEMES) {
      expect(THEME_CHIPS[theme].map((look) => look.value)).toEqual(DENOMINATIONS.map((d) => d.value));
      expect(new Set(THEME_CHIPS[theme].map((look) => `${look.body}${look.insert}`)).size).toBe(DENOMINATIONS.length);
    }
  });

  it('fills each chest with exactly its chips, in denominations that exist', () => {
    const values = new Set(DENOMINATIONS.map((d) => d.value));
    expect(CHEST_MIX).toHaveLength(CHESTS.length);
    CHEST_MIX.forEach((mix, id) => {
      expect(mix.every(([value]) => values.has(value))).toBe(true);
      expect(mix.reduce((sum, [value, count]) => sum + BigInt(value * count), 0n)).toBe(CHESTS[id]!.chips);
    });
  });

  it('stacks a balance in the fewest chips, leaving out a rest under the smallest', () => {
    expect(toChips(0n)).toEqual([]);
    expect(toChips(61_567n)).toEqual([
      [50_000, 1],
      [10_000, 1],
      [1_000, 1],
      [500, 1],
      [50, 1],
      [10, 1],
    ]);
  });

  it('writes faces and dollars', () => {
    expect(chipFace(10)).toBe('10');
    expect(chipFace(50_000)).toBe('50K');
    expect(chipFace(10_000_000n)).toBe('10M');
    expect(formatChipsUsd(10)).toBe('$0.10');
    expect(formatChipsUsd(1_000_000)).toBe('$10,000');
  });
});
