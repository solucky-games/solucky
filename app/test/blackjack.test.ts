import { describe, expect, it } from 'vitest';

import type { BlackjackTerms } from '../app/utils/blackjack';
import {
  type BlackjackTable,
  dealHand,
  handValue,
  newTable,
  PAUSE_MS,
  playBlackjack,
  tick,
  viewOf,
} from '../server/utils/blackjack';
import { parseClientMessage } from '../server/utils/live';

const NOW = 1_000_000;
const who = (a: string) => ({ a, name: null, cc: null, av: null });

/** A full table of these sides, its seats named 'p0', 'p1'… */
function table(sides: [number, number] = [1, 1], target = 3): BlackjackTable {
  const terms: BlackjackTerms = { entry: '100000000', sides, target, feeBps: 1_000 };
  const t = newTable('table', who('creator'), terms);
  t.seats = t.seats.map((_, i) => ({ a: `p${i}`, who: null, cards: [], stood: false }));
  return t;
}

/** A deck that deals these hands (two cards each, seat by seat), then `rest` in order. */
function stacked(hands: [string, string][], rest: string[] = []): string[] {
  const dealt = [...hands.map((hand) => hand[0]), ...hands.map((hand) => hand[1]), ...rest];
  return dealt.reverse();
}

describe('blackjack', () => {
  it('counts an ace as 11 unless that goes over 21', () => {
    expect(handValue(['As', 'Kd'])).toEqual({ total: 21, natural: true });
    expect(handValue(['As', '9d', '5c'])).toEqual({ total: 15, natural: false });
    expect(handValue(['As', 'Ad', '9c'])).toEqual({ total: 21, natural: false });
    expect(handValue(['Ts', '9d', '5c']).total).toBe(24);
  });

  it('gives the move round the seats still in, and the hand to the best side', () => {
    const t = table([2, 1]);
    dealHand(
      t,
      NOW,
      stacked([
        ['Ts', '6h'],
        ['9s', '9h'],
        ['Td', '7c'],
      ]),
    );
    expect(t.turn).toBe(0);
    // Not their turn, and a hit pressed twice draws once.
    expect(playBlackjack(t, 1, 'stand', NOW)).toBe(false);
    expect(playBlackjack(t, 0, 'stand', NOW)).toBe(true);
    expect(t.turn).toBe(1);
    playBlackjack(t, 1, 'stand', NOW);
    playBlackjack(t, 2, 'stand', NOW);
    // 18 on the first side beats 17.
    expect(t.turn).toBeNull();
    expect(t.last).toEqual({ side: 0 });
    expect(t.score).toEqual([1, 0]);
    expect(t.nextAt).toBe(NOW + PAUSE_MS);
  });

  it('ignores a second press of hit that arrives after the card', () => {
    const t = table();
    dealHand(
      t,
      NOW,
      stacked(
        [
          ['2s', '3h'],
          ['Td', '7c'],
        ],
        ['4d', '5d', '6d'],
      ),
    );
    expect(playBlackjack(t, 0, 'hit', NOW, 2)).toBe(true);
    playBlackjack(t, 1, 'stand', NOW);
    expect(playBlackjack(t, 0, 'hit', NOW, 2)).toBe(false);
    expect(t.seats[0]!.cards).toHaveLength(3);
  });

  it('ends the hand at once when a whole side is over 21, not before', () => {
    const t = table([2, 1]);
    dealHand(
      t,
      NOW,
      stacked(
        [
          ['Ts', '6h'],
          ['Tc', '5h'],
          ['Td', '7c'],
        ],
        ['Kd', 'Qd'],
      ),
    );
    playBlackjack(t, 0, 'hit', NOW);
    // One of the two is out: their side plays on.
    expect(t.turn).toBe(1);
    playBlackjack(t, 1, 'hit', NOW);
    expect(t.turn).toBeNull();
    expect(t.last).toEqual({ side: 1 });
  });

  it('stands a blackjack at the deal, and it beats any other 21', () => {
    const t = table();
    dealHand(
      t,
      NOW,
      stacked(
        [
          ['As', 'Kh'],
          ['7d', '7c'],
        ],
        ['7h'],
      ),
    );
    expect(t.turn).toBe(1);
    playBlackjack(t, 1, 'hit', NOW);
    expect(t.last).toEqual({ side: 0 });
  });

  it('plays a push again, and the first move goes round', () => {
    const t = table();
    const same: [string, string][] = [
      ['Ts', '8h'],
      ['Td', '8c'],
    ];
    dealHand(t, NOW, stacked(same));
    expect(t.turn).toBe(0);
    playBlackjack(t, 0, 'stand', NOW);
    playBlackjack(t, 1, 'stand', NOW);
    expect(t.last).toEqual({ side: null });
    expect(t.score).toEqual([0, 0]);
    expect(tick(t, NOW + PAUSE_MS - 1)).toBe(false);
    expect(tick(t, NOW + PAUSE_MS)).toBe(true);
    expect(t.hand).toBe(2);
    // The second hand's first move is the next seat's (unless the deal stood it).
    if (!t.seats[1]!.stood) expect(t.turn).toBe(1);
  });

  it('stands a player out of time', () => {
    const t = table();
    dealHand(
      t,
      NOW,
      stacked([
        ['Ts', '6h'],
        ['Td', '7c'],
      ]),
    );
    expect(tick(t, t.deadline - 1)).toBe(false);
    expect(tick(t, t.deadline)).toBe(true);
    expect(t.seats[0]!.stood).toBe(true);
    expect(t.turn).toBe(1);
  });

  it('ends the table when a side has won its hands', () => {
    const t = table([1, 1], 1);
    dealHand(
      t,
      NOW,
      stacked([
        ['Ts', '6h'],
        ['Td', '7c'],
      ]),
    );
    playBlackjack(t, 0, 'stand', NOW);
    playBlackjack(t, 1, 'stand', NOW);
    expect(t).toMatchObject({ status: 'over', winner: 1, nextAt: null });
    expect(tick(t, NOW + 60_000)).toBe(false);
  });

  it('hides the second card, the total and the deck from the others until the hand ends', () => {
    const t = table();
    dealHand(
      t,
      NOW,
      stacked([
        ['Ts', '6h'],
        ['Td', '7c'],
      ]),
    );
    const mine = viewOf(t, 'p0', NOW);
    expect(mine.you).toBe(0);
    expect(mine.seats[0]).toMatchObject({ cards: ['Ts', '6h'], total: 16 });
    expect(mine.seats[1]).toMatchObject({ cards: ['Td', null], total: null });
    const watcher = viewOf(t, null, NOW);
    expect(watcher.you).toBeNull();
    expect(watcher.seats.map((seat) => seat!.cards[1])).toEqual([null, null]);
    expect(JSON.stringify(watcher)).not.toContain('deck');
    playBlackjack(t, 0, 'stand', NOW);
    playBlackjack(t, 1, 'stand', NOW);
    expect(viewOf(t, null, NOW).seats[1]).toMatchObject({ cards: ['Td', '7c'], total: 17 });
  });

  it('reads blackjack messages', () => {
    const proof = { address: '11111111111111111111111111111111', expires: 1, signature: 'c2ln' };
    const m = '11111111111111111111111111111111';
    expect(parseClientMessage(JSON.stringify({ t: 'bj', a: 'lobby', proof }))).toEqual({ t: 'bj', a: 'lobby', proof });
    expect(parseClientMessage('{"t":"bj","a":"lobby"}')).toEqual({ t: 'bj', a: 'lobby' });
    expect(parseClientMessage(`{"t":"bj","a":"watch","m":"${m}"}`)).toEqual({ t: 'bj', a: 'watch', m });
    expect(parseClientMessage('{"t":"bj","a":"watch","m":"x"}')).toBeNull();
    expect(parseClientMessage('{"t":"bj","a":"act","move":{"a":"hit","n":2}}')).toEqual({
      t: 'bj',
      a: 'act',
      move: { a: 'hit', n: 2 },
    });
    expect(parseClientMessage('{"t":"bj","a":"act","move":{"a":"hit"}}')).toBeNull();
    expect(parseClientMessage('{"t":"bj","a":"act","move":{"a":"double"}}')).toBeNull();
    expect(parseClientMessage('{"t":"bj","a":"say","c":"v","s":"  good\\nluck "}')).toEqual({
      t: 'bj',
      a: 'say',
      c: 'v',
      s: 'good luck',
    });
    expect(parseClientMessage(`{"t":"bj","a":"invite","to":"${m}"}`)).toEqual({ t: 'bj', a: 'invite', to: m });
    expect(parseClientMessage('{"t":"bj","a":"invite"}')).toBeNull();
    expect(parseClientMessage('{"t":"bj","a":"leave"}')).toEqual({ t: 'bj', a: 'leave' });
    expect(parseClientMessage('{"t":"bj"}')).toBeNull();
  });
});
