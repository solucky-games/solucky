import { describe, expect, it } from 'vitest';

import {
  type BaccaratView,
  hasHandsLeft,
  isNatural,
  seatsNow,
  sellsSeat,
  sideAt,
  totalOf,
} from '../app/utils/baccarat';
import { parseClientMessage } from '../server/utils/live';

const who = (a: string) => ({ a, name: null, cc: null, av: null });
const TABLE = 'JCupk8SMKzCzApb7LbW3LHryrj7ZN9i1sGo6w2cSQLdF';

/** Two against one: both of Player's seats taken, Banker's free. */
function view(fields: Partial<BaccaratView> = {}): BaccaratView {
  return {
    id: TABLE,
    creator: who('host'),
    status: 'open',
    entry: '1000000000',
    feeBps: 1_000,
    sides: [2, 1],
    seats: [[who('alice'), who('carol')], [null]],
    rounds: 2,
    round: 0,
    hand: null,
    ...fields,
  };
}

describe('baccarat tables', () => {
  it('counts a hand like the program: faces and tens 0, the last digit only', () => {
    expect(totalOf(['7s', '8h'])).toBe(5);
    expect(totalOf(['9s', '9h', '9d'])).toBe(7);
    expect(totalOf(['Ts', 'Jh', 'Qd'])).toBe(0);
    expect(totalOf(['As', '4h'])).toBe(5);
  });

  it('calls a natural on eight or nine with two cards', () => {
    expect(isNatural(['4s', '4h'])).toBe(true);
    expect(isNatural(['Ks', '9h'])).toBe(true);
    expect(isNatural(['3s', '3h', '2d'])).toBe(false);
    expect(isNatural(['3s', '4h'])).toBe(false);
  });

  it('knows the side a wallet sits on', () => {
    expect(sideAt(view(), 'carol')).toBe(0);
    expect(sideAt(view({ seats: [[null, null], [who('bob')]] }), 'bob')).toBe(1);
    expect(sideAt(view(), 'host')).toBeNull();
    expect(sideAt(view(), null)).toBeNull();
  });

  it('sells a free seat while open, nothing while dealing, and the next hand after a deal', () => {
    expect(sellsSeat(view(), 0)).toBe(false);
    expect(sellsSeat(view(), 1)).toBe(true);
    expect(sellsSeat(view({ status: 'dealing' }), 1)).toBe(false);
    const dealt = view({ status: 'dealt', round: 1 });
    expect(sellsSeat(dealt, 0)).toBe(true);
    expect(seatsNow(dealt)).toEqual([[null, null], [null]]);
    const last = view({ status: 'dealt', round: 2 });
    expect(hasHandsLeft(last)).toBe(false);
    expect(sellsSeat(last, 1)).toBe(false);
    expect(seatsNow(last)).toBe(last.seats);
    expect(sellsSeat(view({ status: 'dealt', round: 9, rounds: 0 }), 1)).toBe(true);
  });
});

describe('baccarat messages', () => {
  const parse = (message: object) => parseClientMessage(JSON.stringify(message));

  it('takes the room, a table, a chain read, chat and invitations', () => {
    expect(parse({ t: 'bc', a: 'lobby' })).toEqual({ t: 'bc', a: 'lobby' });
    expect(parse({ t: 'bc', a: 'watch', m: TABLE })).toEqual({ t: 'bc', a: 'watch', m: TABLE });
    expect(parse({ t: 'bc', a: 'sync', m: TABLE })).toEqual({ t: 'bc', a: 'sync', m: TABLE });
    expect(parse({ t: 'bc', a: 'say', c: 'v', s: '  good \n luck  ' })).toEqual({
      t: 'bc',
      a: 'say',
      c: 'v',
      s: 'good luck',
    });
    expect(parse({ t: 'bc', a: 'invite', to: TABLE })).toEqual({ t: 'bc', a: 'invite', to: TABLE });
    expect(parse({ t: 'bc', a: 'leave' })).toEqual({ t: 'bc', a: 'leave' });
  });

  it('refuses what it does not know: there are no moves, the chain deals', () => {
    expect(parse({ t: 'bc', a: 'act', move: { a: 'hit', n: 2 } })).toBeNull();
    expect(parse({ t: 'bc', a: 'watch', m: 'not an address' })).toBeNull();
    expect(parse({ t: 'bc', a: 'invite', to: 42 })).toBeNull();
    expect(parse({ t: 'bc', a: 'say', c: 'x', s: 'hi' })).toBeNull();
  });
});
