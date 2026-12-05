import { describe, expect, it } from 'vitest';

import type { PokerTerms } from '../app/utils/poker';
import {
  addChips,
  begin,
  bestHand,
  blindsAt,
  leaveSeat,
  shuffledDeck,
  newTable,
  playPoker,
  type PokerTable,
  startHand,
  tick,
  pokerView,
  wakeAt,
} from '../server/utils/poker';
import { parseClientMessage } from '../server/utils/live';

const NOW = 1_000_000;
const TERMS: PokerTerms = {
  seats: 6,
  minBuy: 100,
  maxBuy: 1000,
  smallBlind: 5,
  levelSeconds: 600,
  lateSeconds: 0,
  royaltyBps: 1000,
  payoutBps: [7000, 3000, 0],
};

/** A table playing, with one stack per seat from seat 0, and the button about to land on seat 0. */
function table(stacks: number[], terms: Partial<PokerTerms> = {}): PokerTable {
  const t = newTable('t', 'creator', { ...TERMS, ...terms });
  stacks.forEach((stack, i) => addChips(t, i, { a: `p${i}`, who: null, cc: null }, stack));
  begin(t, NOW, t.seats.length - 1);
  return t;
}

/** A deck that deals these cards in order: two to each player from the lowest seat, then the board. */
const stack = (...cards: string[]) => [...shuffledDeck().filter((card) => !cards.includes(card)), ...cards.reverse()];

const stacks = (t: PokerTable) => t.seats.map((seat) => seat?.stack);
const chips = (t: PokerTable) => t.seats.reduce((sum, seat) => sum + (seat ? seat.stack + seat.total : 0), 0);

describe('poker hands', () => {
  const cat = (...cards: string[]) => bestHand(cards).cat;

  it('names the best five of seven', () => {
    expect(cat('As', 'Ks', 'Qs', 'Js', 'Ts', '2d', '3c')).toBe(8);
    expect(cat('9s', '9h', '9d', '9c', 'Ts', '2d', '3c')).toBe(7);
    expect(cat('9s', '9h', '9d', 'Tc', 'Ts', '2d', '2c')).toBe(6);
    expect(cat('2s', '7s', '9s', 'Js', 'Ks', 'Kd', 'Kc')).toBe(5);
    expect(cat('5s', '6h', '7d', '8c', '9s', '9d', '9c')).toBe(4);
    expect(cat('9s', '9h', '9d', 'Tc', '4s', '2d', 'Kc')).toBe(3);
    expect(cat('9s', '9h', 'Td', 'Tc', '4s', '4d', 'Kc')).toBe(2);
    expect(cat('9s', '9h', 'Td', 'Jc', '4s', '2d', 'Kc')).toBe(1);
    expect(cat('9s', '8h', 'Td', 'Jc', '4s', '2d', 'Kc')).toBe(0);
  });

  it('counts the wheel as the lowest straight', () => {
    const wheel = bestHand(['As', '2h', '3d', '4c', '5s', 'Kd', 'Qc']);
    const six = bestHand(['2h', '3d', '4c', '5s', '6s', 'Kd', 'Qc']);
    expect(wheel.cat).toBe(4);
    expect(six.score).toBeGreaterThan(wheel.score);
  });

  it('breaks ties on kickers, and ties equal hands', () => {
    const board = ['Ah', 'Kd', '7c', '4s', '2d'];
    expect(bestHand(['As', 'Qc', ...board]).score).toBeGreaterThan(bestHand(['Ac', 'Jc', ...board]).score);
    expect(bestHand(['As', '3c', ...board]).score).toBe(bestHand(['Ac', '3h', ...board]).score);
    // Two pair beats a higher single pair; the higher two pair wins.
    expect(bestHand(['Ks', '7s', ...board]).score).toBeGreaterThan(bestHand(['As', 'Qs', ...board]).score);
    expect(bestHand(['As', 'Kc', ...board]).score).toBeGreaterThan(bestHand(['Ks', '7s', ...board]).score);
  });

  it('shuffles the 52 cards', () => {
    expect(new Set(shuffledDeck()).size).toBe(52);
  });
});

describe('poker table', () => {
  it('posts the blinds and gives the first move to the seat after the big blind', () => {
    const t = table([500, 500, 500]);
    expect(startHand(t, NOW)).toBe(true);
    expect(t.button).toBe(0);
    expect(t.seats.slice(0, 3).map((seat) => seat!.bet)).toEqual([0, 5, 10]);
    expect(t.turn).toBe(0);
    expect(pokerView(t, 'p0', NOW).minRaise).toBe(20);
  });

  it('head to head, the button posts the small blind and moves first, then last', () => {
    const t = table([500, 500]);
    startHand(t, NOW);
    expect(t.button).toBe(0);
    expect(t.seats[0]!.bet).toBe(5);
    expect(t.turn).toBe(0);
    playPoker(t, 0, { a: 'call' }, NOW);
    expect(t.turn).toBe(1); // The big blind may still raise.
    playPoker(t, 1, { a: 'check' }, NOW);
    expect(t.street).toBe(1);
    expect(t.board).toHaveLength(3);
    expect(t.turn).toBe(1);
  });

  it('refuses moves out of turn, checks facing a bet and raises below the minimum', () => {
    const t = table([500, 500, 500]);
    startHand(t, NOW);
    expect(playPoker(t, 1, { a: 'call' }, NOW)).toBe(false);
    expect(playPoker(t, 0, { a: 'check' }, NOW)).toBe(false);
    expect(playPoker(t, 0, { a: 'raise', to: 15 }, NOW)).toBe(false);
    expect(playPoker(t, 0, { a: 'raise', to: 501 }, NOW)).toBe(false);
    expect(playPoker(t, 0, { a: 'raise', to: 30 }, NOW)).toBe(true);
    // A raise of 20 makes the next at least 20 more.
    expect(playPoker(t, 1, { a: 'raise', to: 40 }, NOW)).toBe(false);
    expect(playPoker(t, 1, { a: 'raise', to: 50 }, NOW)).toBe(true);
    expect(chips(t)).toBe(1500);
  });

  it('gives the pot to the last player in, without showing cards', () => {
    const t = table([500, 500, 500]);
    startHand(t, NOW);
    playPoker(t, 0, { a: 'raise', to: 30 }, NOW);
    playPoker(t, 1, { a: 'fold' }, NOW);
    playPoker(t, 2, { a: 'fold' }, NOW);
    expect(stacks(t).slice(0, 3)).toEqual([515, 495, 490]);
    expect(t.street).toBeNull();
    expect(pokerView(t, null, NOW).seats[0]!.cards).toEqual([]);
    expect(t.last!.wins).toEqual([{ seat: 0, amount: 45, cat: null, best: [] }]);
  });

  it('pays the best hand at the showdown and shows the hands', () => {
    const t = table([500, 500]);
    startHand(t, NOW, stack('As', 'Ad', 'Kc', 'Kh', '2c', '7d', '9h', 'Js', '3s'));
    playPoker(t, 0, { a: 'call' }, NOW);
    playPoker(t, 1, { a: 'check' }, NOW);
    for (let street = 1; street <= 3; street++) {
      expect(pokerView(t, null, NOW).seats[0]!.cards).toEqual([null, null]);
      playPoker(t, 1, { a: 'check' }, NOW);
      playPoker(t, 0, { a: 'check' }, NOW);
    }
    expect(stacks(t).slice(0, 2)).toEqual([510, 490]);
    expect(t.last!.wins[0]).toMatchObject({ seat: 0, amount: 20, cat: 1 });
    expect(pokerView(t, null, NOW).seats[1]!.cards).toEqual(['Kc', 'Kh']);
  });

  it('a short all-in does not reopen the betting for those who acted, but lets the others raise', () => {
    const t = table([500, 500, 130]);
    startHand(t, NOW);
    expect(playPoker(t, 0, { a: 'raise', to: 100 }, NOW)).toBe(true);
    expect(playPoker(t, 1, { a: 'call' }, NOW)).toBe(true);
    // The big blind goes all in for 30 more: less than the 90 the last raise added.
    expect(playPoker(t, 2, { a: 'raise', to: 130 }, NOW)).toBe(true);
    expect(t.turn).toBe(0);
    expect(pokerView(t, 'p0', NOW).mayRaise).toBe(false);
    expect(playPoker(t, 0, { a: 'raise', to: 300 }, NOW)).toBe(false);
    expect(playPoker(t, 0, { a: 'call' }, NOW)).toBe(true);
    expect(playPoker(t, 1, { a: 'raise', to: 300 }, NOW)).toBe(false);
    expect(playPoker(t, 1, { a: 'call' }, NOW)).toBe(true);
    expect(t.street).toBe(1);

    // A player who has not acted yet may still raise over a short all-in, and a full raise reopens it for all.
    const u = table([500, 130, 500]);
    startHand(u, NOW);
    playPoker(u, 0, { a: 'raise', to: 100 }, NOW);
    expect(playPoker(u, 1, { a: 'raise', to: 130 }, NOW)).toBe(true);
    expect(pokerView(u, 'p2', NOW).mayRaise).toBe(true);
    expect(playPoker(u, 2, { a: 'raise', to: 300 }, NOW)).toBe(true);
    expect(pokerView(u, 'p0', NOW).mayRaise).toBe(true);
    expect(chips(u)).toBe(1130);
  });

  it('short all-ins that add up to a full raise reopen the betting', () => {
    const t = table([500, 150, 200, 500]);
    startHand(t, NOW);
    playPoker(t, 3, { a: 'raise', to: 100 }, NOW);
    playPoker(t, 0, { a: 'call' }, NOW);
    playPoker(t, 1, { a: 'raise', to: 150 }, NOW);
    playPoker(t, 2, { a: 'raise', to: 200 }, NOW);
    // 50 and 50 more: together past the 90 of the last full raise.
    expect(t.turn).toBe(3);
    expect(playPoker(t, 3, { a: 'raise', to: 400 }, NOW)).toBe(true);
  });

  it('splits side pots: a short stack all in only plays for what it matched', () => {
    // Seat 0 (button) has the best hand but 100 chips; seat 1 beats seat 2.
    const t = table([100, 500, 500]);
    startHand(t, NOW, stack('As', 'Ad', 'Kc', 'Kh', 'Qc', 'Qh', '2c', '7d', '9h', 'Js', '3s'));
    playPoker(t, 0, { a: 'raise', to: 100 }, NOW);
    playPoker(t, 1, { a: 'raise', to: 300 }, NOW);
    playPoker(t, 2, { a: 'call' }, NOW);
    while (t.street !== null) playPoker(t, t.turn!, { a: 'check' }, NOW);
    // Main pot 300 to the aces; the side pot of 400 to the kings.
    expect(stacks(t).slice(0, 3)).toEqual([300, 600, 200]);
    expect(chips(t)).toBe(1100);
  });

  it('runs the board out when nobody is left to bet, and returns an uncalled bet', () => {
    const t = table([500, 200]);
    startHand(t, NOW, stack('As', 'Ad', 'Kc', 'Kh', '2c', '7d', '9h', 'Js', '3s'));
    playPoker(t, 0, { a: 'raise', to: 500 }, NOW);
    playPoker(t, 1, { a: 'call' }, NOW);
    expect(t.street).toBeNull();
    expect(t.board).toHaveLength(5);
    expect(stacks(t).slice(0, 2)).toEqual([700, 0]);
    expect(t.status).toBe('over');
    expect(t.places).toEqual(['p0', 'p1']);
  });

  it('splits a tied pot, the odd chip to the first seat after the button', () => {
    const t = table([500, 500, 500]);
    startHand(t, NOW, stack('2s', '3d', 'Ac', 'Kh', 'Ad', 'Ks', 'Qc', 'Jd', 'Th', '4s', '4h'));
    playPoker(t, 0, { a: 'fold' }, NOW);
    playPoker(t, 1, { a: 'call' }, NOW);
    playPoker(t, 2, { a: 'check' }, NOW);
    playPoker(t, 1, { a: 'raise', to: 15 }, NOW);
    playPoker(t, 2, { a: 'call' }, NOW);
    while (t.street !== null) playPoker(t, t.turn!, { a: 'check' }, NOW);
    expect(stacks(t).slice(0, 3)).toEqual([500, 500, 500]);
    expect(chips(t)).toBe(1500);
  });

  it('plays a move out of time: a check, or a fold to a bet, and sits the player out after two', () => {
    const t = table([500, 500, 500]);
    startHand(t, NOW);
    expect(tick(t, NOW + 1_000)).toBe(false);
    expect(wakeAt(t)).toBe(t.deadline);
    tick(t, t.deadline);
    expect(t.seats[0]!.folded).toBe(true);
    expect(t.seats[0]!.away).toBe(1);
    playPoker(t, 1, { a: 'fold' }, NOW);
    tick(t, t.nextAt);
    while (t.turn !== 0) playPoker(t, t.turn!, { a: 'call' }, NOW);
    tick(t, t.deadline); // The big blind's option: a check.
    expect(t.seats[0]!.folded).toBe(false);
    while (t.street !== null) playPoker(t, t.turn!, { a: 'check' }, NOW);
    expect(pokerView(t, null, NOW).seats[0]!.away).toBe(true);
    // From now on their turn passes at once.
    tick(t, t.nextAt);
    tick(t, t.nextAt + 60_000);
    expect(t.turn).not.toBe(0);
  });

  it('doubles the blinds each level', () => {
    const t = table([500, 500]);
    expect(blindsAt(t, NOW)).toEqual([5, 10]);
    expect(blindsAt(t, NOW + 600_000)).toEqual([10, 20]);
    expect(blindsAt(t, NOW + 1_800_000)).toEqual([40, 80]);
    expect(pokerView(t, null, NOW + 60_000).levelMs).toBe(540_000);
  });

  it('ranks players by the order they went out, the smaller stack first in the same hand', () => {
    const t = table([100, 200, 900]);
    startHand(t, NOW, stack('2s', '3d', '4c', '5h', 'Ad', 'As', 'Kc', 'Jd', 'Th', '8s', '8h'));
    playPoker(t, 0, { a: 'raise', to: 100 }, NOW);
    playPoker(t, 1, { a: 'raise', to: 200 }, NOW);
    playPoker(t, 2, { a: 'call' }, NOW);
    expect(t.status).toBe('over');
    expect(t.places).toEqual(['p2', 'p1', 'p0']);
  });

  it('keeps the table open through late entry: a player out may buy again, a new one may sit', () => {
    const t = table([200, 200], { lateSeconds: 600 });
    startHand(t, NOW, stack('As', 'Ad', 'Kc', 'Kh', '2c', '7d', '9h', 'Js', '3s'));
    playPoker(t, 0, { a: 'raise', to: 200 }, NOW);
    playPoker(t, 1, { a: 'call' }, NOW);
    expect(t.status).toBe('playing');
    expect(t.bust).toEqual(['p1']);
    expect(tick(t, t.nextAt)).toBe(false); // One stack: no hand, and the table waits.
    expect(wakeAt(t)).toBe(NOW + 600_000);
    expect(addChips(t, 1, { a: 'p1', who: null, cc: null }, 300)).toBe(true);
    expect(addChips(t, 1, { a: 'p9', who: null, cc: null }, 300)).toBe(false); // The seat is taken.
    expect(addChips(t, 2, { a: 'p1', who: null, cc: null }, 300)).toBe(false); // One seat each.
    expect(t.bust).toEqual([]);
    expect(tick(t, t.nextAt)).toBe(true);
    expect(t.hand).toBe(2);
  });

  it('ends at the close of late entry when one stack is left', () => {
    const t = table([200, 200], { lateSeconds: 600 });
    startHand(t, NOW, stack('As', 'Ad', 'Kc', 'Kh', '2c', '7d', '9h', 'Js', '3s'));
    playPoker(t, 0, { a: 'raise', to: 200 }, NOW);
    playPoker(t, 1, { a: 'call' }, NOW);
    expect(tick(t, NOW + 600_000)).toBe(true);
    expect(t.status).toBe('over');
    expect(t.places).toEqual(['p0', 'p1']);
  });

  it('lets a player leave with their chips only before the first hand', () => {
    const t = newTable('t', 'creator', TERMS);
    addChips(t, 0, { a: 'a', who: null, cc: null }, 300);
    expect(leaveSeat(t, 'a')).toBe(true);
    expect(t.sold).toBe(0);
    const playing = table([500, 500]);
    expect(leaveSeat(playing, 'p0')).toBe(false);
  });

  it('shows a player their own cards and nobody else’s', () => {
    const t = table([500, 500, 500]);
    startHand(t, NOW);
    const mine = pokerView(t, 'p1', NOW);
    expect(mine.you).toBe(1);
    expect(mine.seats[1]!.cards.every((card) => typeof card === 'string')).toBe(true);
    expect(mine.seats[0]!.cards).toEqual([null, null]);
    expect(JSON.stringify(pokerView(t, null, NOW))).not.toContain(t.seats[1]!.cards[0]);
    expect(JSON.stringify(mine)).not.toContain('deck');
  });
});

describe('poker messages', () => {
  const parse = (message: object) => parseClientMessage(JSON.stringify({ t: 'pk', ...message }));
  const TABLE = '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU';

  it('takes the list, a table, and a table to read from the chain', () => {
    expect(parse({ a: 'lobby' })).toEqual({ t: 'pk', a: 'lobby' });
    expect(parse({ a: 'watch', m: TABLE })).toEqual({ t: 'pk', a: 'watch', m: TABLE });
    expect(parse({ a: 'sync', m: TABLE })).toEqual({ t: 'pk', a: 'sync', m: TABLE });
    expect(parse({ a: 'watch', m: 'not an address' })).toBeNull();
    expect(parse({ a: 'deal' })).toBeNull();
  });

  it('takes the moves, a raise with a whole amount', () => {
    expect(parse({ a: 'act', move: { a: 'fold', to: 9 } })).toEqual({ t: 'pk', a: 'act', move: { a: 'fold' } });
    expect(parse({ a: 'act', move: { a: 'raise', to: 40 } })).toEqual({
      t: 'pk',
      a: 'act',
      move: { a: 'raise', to: 40 },
    });
    for (const to of [0, -5, 1.5, '40', undefined]) expect(parse({ a: 'act', move: { a: 'raise', to } })).toBeNull();
    expect(parse({ a: 'act', move: { a: 'win' } })).toBeNull();
  });

  it('takes a line of chat as one line of plain text, of a fair length', () => {
    expect(parse({ a: 'say', c: 'v', s: '  nice\n\thand\u0000  ' })).toEqual({
      t: 'pk',
      a: 'say',
      c: 'v',
      s: 'nice hand',
    });
    expect(parse({ a: 'say', c: 'p', s: 'gg' })).toMatchObject({ c: 'p', s: 'gg' });
    expect(parse({ a: 'say', c: 'x', s: 'gg' })).toBeNull();
    expect(parse({ a: 'say', c: 'v', s: '   ' })).toBeNull();
    expect(parse({ a: 'say', c: 'v', s: 'a'.repeat(201) })).toBeNull();
  });
});
