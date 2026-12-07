import { describe, expect, it } from 'vitest';

import { type BuyState, buyBlock, CLOSING_MS } from '../app/utils/buy';

const ready: BuyState = {
  price: 100n,
  period: 20_758,
  loading: false,
  failed: false,
  notSetUp: false,
  paused: false,
  taken: false,
  tooBig: false,
  lottery: true,
  msLeft: 3_600_000,
  open: true,
  full: false,
  balance: 1_000n,
  cost: 200n,
  busy: false,
  spinning: false,
};

describe('buyBlock', () => {
  it('lets a player buy once the round on sale is known', () => {
    expect(buyBlock(ready)).toBeNull();
  });

  it('waits for the price and the round instead of doing nothing on click', () => {
    expect(buyBlock({ ...ready, price: null, loading: true })).toBe('loading');
    expect(buyBlock({ ...ready, period: null })).toBe('loading');
    expect(buyBlock({ ...ready, price: null, failed: true })).toBe('unavailable');
    // A known price outlives a later failed refresh.
    expect(buyBlock({ ...ready, failed: true })).toBeNull();
  });

  it('stops in the last seconds of a lottery round, never in Guess', () => {
    expect(buyBlock({ ...ready, msLeft: CLOSING_MS - 1 })).toBe('closing');
    expect(buyBlock({ ...ready, msLeft: CLOSING_MS })).toBeNull();
    expect(buyBlock({ ...ready, lottery: false, msLeft: 0 })).toBeNull();
  });

  it('explains why the number or the round cannot take a ticket', () => {
    expect(buyBlock({ ...ready, notSetUp: true })).toBe('notSetUp');
    expect(buyBlock({ ...ready, paused: true })).toBe('paused');
    expect(buyBlock({ ...ready, open: false })).toBe('over');
    expect(buyBlock({ ...ready, full: true })).toBe('full');
    expect(buyBlock({ ...ready, taken: true })).toBe('taken');
    expect(buyBlock({ ...ready, tooBig: true })).toBe('outOfRange');
  });

  it('compares the chips in the purse with the whole cost, not just the price', () => {
    expect(buyBlock({ ...ready, balance: 150n })).toBe('notEnough');
    expect(buyBlock({ ...ready, balance: null })).toBeNull();
  });

  it('refuses a second purchase while one is running', () => {
    expect(buyBlock({ ...ready, busy: true })).toBe('busy');
    expect(buyBlock({ ...ready, spinning: true })).toBe('spinning');
  });
});
