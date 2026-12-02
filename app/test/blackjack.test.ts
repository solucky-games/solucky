import { describe, expect, it } from 'vitest';

import {
  type BlackjackTable,
  dealHand,
  expireMove,
  handValue,
  newDeck,
  playMove,
  viewOf,
} from '../server/utils/blackjack';
import { parseClientMessage } from '../server/utils/live';

const NOW = 1_000_000;

function table(): BlackjackTable {
  const player = (peer: string) => ({ peer, who: null, cc: null });
  return {
    id: 't',
    players: [player('a'), player('b')],
    hands: [[], []],
    stood: [false, false],
    deck: [],
    turn: null,
    deadline: 0,
    result: null,
    first: 0,
    score: [0, 0],
    again: [false, false],
    gone: null,
  };
}

/** A hand dealt from a stacked deck: the first player's two cards, the second's two, then the hits in order. */
function dealt(...cards: string[]) {
  const t = table();
  dealHand(t, NOW, cards.reverse());
  return t;
}

describe('blackjack', () => {
  it('counts aces as 11 unless that goes over 21', () => {
    expect(handValue(['As', 'Kd'])).toEqual({ total: 21, natural: true });
    expect(handValue(['As', 'Ad', '9c'])).toEqual({ total: 21, natural: false });
    expect(handValue(['As', '6h'])).toEqual({ total: 17, natural: false });
    expect(handValue(['As', '6h', 'Kc'])).toEqual({ total: 17, natural: false });
    expect(handValue(['Kh', 'Qs', '5d']).total).toBe(25);
  });

  it('shuffles the 52 cards', () => {
    const deck = newDeck();
    expect(deck).toHaveLength(52);
    expect(new Set(deck).size).toBe(52);
  });

  it('takes turns, skips a player who stood, and pays the higher total', () => {
    const t = dealt('9s', '7h', 'Td', '6c', '3s');
    expect(t.turn).toBe(0);
    playMove(t, 1, 'hit', NOW); // Not their move: nothing happens.
    expect(t.hands[1]).toHaveLength(2);
    playMove(t, 0, 'hit', NOW);
    expect(handValue(t.hands[0]).total).toBe(19);
    expect(t.turn).toBe(1);
    playMove(t, 1, 'stand', NOW);
    expect(t.turn).toBe(0);
    playMove(t, 0, 'stand', NOW);
    expect(t.result).toBe(0);
    expect(t.score).toEqual([1, 0]);
    expect(t.turn).toBeNull();
  });

  it('deals one card for a double click on hit', () => {
    const t = dealt('9s', '7h', 'Td', '6c', '2s', '3s');
    playMove(t, 1, 'stand', NOW); // Not their move yet.
    playMove(t, 0, 'stand', NOW);
    playMove(t, 1, 'hit', NOW, 2);
    playMove(t, 1, 'hit', NOW, 2); // The same press again: the hand already holds 3.
    expect(t.hands[1]).toEqual(['Td', '6c', '2s']);
    playMove(t, 1, 'hit', NOW, 3);
    expect(t.hands[1]).toHaveLength(4);
  });

  it('loses a hand that goes over 21 at once', () => {
    const t = dealt('9s', '7h', 'Td', '6c', 'Ks');
    playMove(t, 0, 'hit', NOW);
    expect(t.result).toBe(1);
    expect(t.score).toEqual([0, 1]);
  });

  it('stands a blackjack at the deal, and it beats any other 21', () => {
    const t = dealt('As', 'Kh', '7d', '4c', 'Ks');
    expect(t.stood).toEqual([true, false]);
    expect(t.turn).toBe(1);
    playMove(t, 1, 'hit', NOW);
    expect(handValue(t.hands[1]).total).toBe(21);
    expect(t.result).toBe(0);
  });

  it('pushes on equal totals', () => {
    const t = dealt('Ts', '8h', '9d', '9c');
    playMove(t, 0, 'stand', NOW);
    playMove(t, 1, 'stand', NOW);
    expect(t.result).toBe('push');
    expect(t.score).toEqual([0, 0]);
  });

  it('stands a player whose time is up', () => {
    const t = dealt('Ts', '8h', '9d', '9c');
    expireMove(t, t.deadline - 1);
    expect(t.turn).toBe(0);
    expireMove(t, t.deadline);
    expect(t.stood[0]).toBe(true);
    expect(t.turn).toBe(1);
  });

  it('alternates who goes first', () => {
    const t = dealt('Ts', '8h', '9d', '9c');
    expect(t.turn).toBe(0);
    dealHand(t, NOW, ['Ts', '8h', '9d', '9c']);
    expect(t.turn).toBe(1);
  });

  it('hides the other hole card and total until the hand is over', () => {
    const t = dealt('Ts', '8h', '9d', '7c');
    expect(viewOf(t, 0, NOW)).toMatchObject({
      you: ['Ts', '8h'],
      total: 18,
      them: ['9d', null],
      theirs: null,
      turn: 'you',
      result: null,
    });
    expect(viewOf(t, 1, NOW)).toMatchObject({ them: ['Ts', null], turn: 'them' });
    playMove(t, 0, 'stand', NOW);
    playMove(t, 1, 'stand', NOW);
    expect(viewOf(t, 1, NOW)).toMatchObject({ them: ['Ts', '8h'], theirs: 18, result: 'lose', score: [0, 1] });
    expect(JSON.stringify(viewOf(t, 0, NOW))).not.toContain('deck');
  });

  it('reads blackjack messages', () => {
    const proof = { address: '11111111111111111111111111111111', expires: 1_900_000_000, signature: 'c2ln' };
    expect(parseClientMessage(JSON.stringify({ t: 'bj', a: 'join', proof }))).toEqual({ t: 'bj', a: 'join', proof });
    expect(parseClientMessage('{"t":"bj","a":"join"}')).toEqual({ t: 'bj', a: 'join' });
    expect(parseClientMessage('{"t":"bj","a":"stand","proof":1}')).toEqual({ t: 'bj', a: 'stand' });
    expect(parseClientMessage('{"t":"bj","a":"hit","n":2}')).toEqual({ t: 'bj', a: 'hit', n: 2 });
    expect(parseClientMessage('{"t":"bj","a":"hit"}')).toBeNull();
    expect(parseClientMessage('{"t":"bj","a":"double"}')).toBeNull();
    expect(parseClientMessage('{"t":"bj"}')).toBeNull();
  });
});
