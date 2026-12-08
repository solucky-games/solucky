import { describe, expect, it } from 'vitest';

import type { PokerTerms } from '../app/utils/poker';
import { addChips, begin, newTable, playPoker, pokerView, startHand, shuffledDeck, tick } from '../server/utils/poker';
import { botMove, equity } from '../server/utils/pokerBot';

const TERMS: PokerTerms = {
  seats: 6,
  minBuy: 100,
  maxBuy: 1000,
  smallBlind: 5,
  levelSeconds: 60,
  lateSeconds: 0,
  royaltyBps: 0,
  payoutBps: [10_000, 0, 0],
};

/** A deck that deals these cards first: two to each player from the lowest seat, then the board. */
const stack = (...cards: string[]) => [...shuffledDeck().filter((card) => !cards.includes(card)), ...cards.reverse()];

describe('the house player', () => {
  it('knows a strong hand from a weak one', () => {
    expect(equity(['As', 'Ad'], [], 1, 2_000)).toBeGreaterThan(0.8);
    expect(equity(['7s', '2d'], [], 1, 2_000)).toBeLessThan(0.4);
    expect(equity(['As', 'Ks'], ['Qs', 'Js', 'Ts'], 3, 200)).toBe(1);
  });

  it('only ever makes moves the table takes, to the end of a table', () => {
    for (const players of [2, 3, 6]) {
      const table = newTable('t', 'house', TERMS);
      for (let i = 0; i < players; i++) addChips(table, i, { a: `p${i}`, who: null, cc: null }, 100 + i * 150);
      let now = 1_000_000;
      begin(table, now);
      for (let step = 0; table.status === 'playing'; step++) {
        expect(step).toBeLessThan(20_000);
        now += 1_000;
        if (table.turn === null) {
          now = Math.max(now, table.nextAt);
          tick(table, now);
          continue;
        }
        const seat = table.turn;
        const move = botMove(pokerView(table, `p${seat}`, now), Math.random, 40);
        expect(playPoker(table, seat, move, now), JSON.stringify(move)).toBe(true);
      }
      expect(table.status).toBe('over');
      expect(table.places).toHaveLength(players);
    }
  });

  it('never folds pocket aces to a raise, and folds seven-two to an all in', () => {
    // Heads up: seat 0 has the button and the small blind, seat 1 the big blind.
    const aces = newTable('t', 'house', TERMS);
    addChips(aces, 0, { a: 'p0', who: null, cc: null }, 1_000);
    addChips(aces, 1, { a: 'p1', who: null, cc: null }, 1_000);
    begin(aces, 0, 1);
    startHand(aces, 0, stack('Kc', 'Qd', 'As', 'Ad'));
    expect(playPoker(aces, 0, { a: 'raise', to: 60 }, 0)).toBe(true);
    for (let i = 0; i < 20; i++) expect(botMove(pokerView(aces, 'p1', 0)).a).not.toBe('fold');

    const junk = newTable('t', 'house', TERMS);
    addChips(junk, 0, { a: 'p0', who: null, cc: null }, 1_000);
    addChips(junk, 1, { a: 'p1', who: null, cc: null }, 1_000);
    begin(junk, 0, 1);
    startHand(junk, 0, stack('Kc', 'Kd', '7s', '2d'));
    expect(playPoker(junk, 0, { a: 'raise', to: 1_000 }, 0)).toBe(true);
    for (let i = 0; i < 20; i++) expect(botMove(pokerView(junk, 'p1', 0))).toEqual({ a: 'fold' });
  });
});
