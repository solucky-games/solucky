import { describe, expect, test } from 'bun:test';

import { address, getAddressDecoder } from '@solana/kit';

import {
  BACCARAT,
  cardCode,
  commissionFor,
  getTableEncoder,
  getTableSize,
  handTotal,
  isClosable,
  isDealable,
  NO_CARD,
  Outcome,
  Side,
  sideOf,
  type Table,
  TABLE_OFFSETS,
  TableStatus,
} from '../src';

const ALICE = address('JCupk8SMKzCzApb7LbW3LHryrj7ZN9i1sGo6w2cSQLdF');
const BOB = address('SysvarS1otHashes111111111111111111111111111');

function table(fields: Partial<Table> = {}): Table {
  return {
    discriminator: new Uint8Array(8),
    opener: ALICE,
    joiner: BOB,
    status: TableStatus.Joined,
    openerSide: Side.Banker,
    stake: 1_000_000_000n,
    nonce: 1n,
    feeBps: 500,
    openedAt: 1_000n,
    targetSlot: 100n,
    drawSlot: 0n,
    slotHash: new Uint8Array(32),
    randomness: new Uint8Array(32),
    playerCards: Uint8Array.of(NO_CARD, NO_CARD, NO_CARD),
    bankerCards: Uint8Array.of(NO_CARD, NO_CARD, NO_CARD),
    outcome: Outcome.Pending,
    payout: 0n,
    fee: 0n,
    dealtAt: 0n,
    bump: 255,
    ...fields,
  };
}

describe('baccarat', () => {
  test('is game 4', () => expect(BACCARAT).toBe(4));

  test('cards read as rank then suit', () => {
    expect([0, 9, 12, 13, 26, 51].map(cardCode)).toEqual(['As', 'Ts', 'Ks', 'Ah', 'Ad', 'Kc']);
    expect(cardCode(NO_CARD)).toBeNull();
  });

  test('hands count their last digit, tens and faces 0', () => {
    expect(handTotal([6, 7, NO_CARD])).toBe(5); // 7 + 8
    expect(handTotal([8, 8, 8])).toBe(7); // 9 + 9 + 9
    expect(handTotal([9, 10, 11])).toBe(0); // 10, J, Q
    expect(handTotal([0, 13 + 3])).toBe(5); // A + 4 of hearts
  });

  test('the commission is 5% of the stake, rounded down', () => {
    expect(commissionFor(2_000_000n)).toBe(100_000n);
    expect(commissionFor(19n)).toBe(0n);
  });

  test('each player has the side they chose, the joiner the other', () => {
    expect(sideOf(table(), ALICE)).toBe(Side.Banker);
    expect(sideOf(table(), BOB)).toBe(Side.Player);
    expect(sideOf(table(), address('11111111111111111111111111111111'))).toBeNull();
  });

  test('a joined table deals once its slot passed; a dealt one closes an hour later', () => {
    expect(isDealable(table(), 100n)).toBe(false);
    expect(isDealable(table(), 101n)).toBe(true);
    expect(isDealable(table({ status: TableStatus.Open }), 101n)).toBe(false);
    const dealt = table({ status: TableStatus.Dealt, dealtAt: 10_000n });
    expect(isClosable(dealt, (10_000 + 3_599) * 1000)).toBe(false);
    expect(isClosable(dealt, (10_000 + 3_600) * 1000)).toBe(true);
    expect(isClosable(table(), Number.MAX_SAFE_INTEGER)).toBe(false);
  });

  test('the lobby filters on the opener, the joiner and the status', () => {
    const bytes = getTableEncoder().encode(table({ status: TableStatus.Dealt }));
    expect(bytes.length).toBe(getTableSize());
    const at = (offset: number) => getAddressDecoder().decode(bytes.slice(offset, offset + 32));
    expect(at(TABLE_OFFSETS.opener)).toBe(ALICE);
    expect(at(TABLE_OFFSETS.joiner)).toBe(BOB);
    expect(bytes[TABLE_OFFSETS.status]).toBe(TableStatus.Dealt);
  });
});
