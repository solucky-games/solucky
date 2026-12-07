import { describe, expect, test } from 'bun:test';

import { address, getAddressDecoder } from '@solana/kit';

import {
  BACCARAT,
  cardCode,
  dealTableInstruction,
  findPursePda,
  getTableEncoder,
  getTableSize,
  handTotal,
  isClosable,
  isDealable,
  isStartable,
  isTableJoinable,
  NO_CARD,
  Outcome,
  seatsOf,
  Side,
  tableSideOf,
  type Table,
  TABLE_OFFSETS,
  tableSplit,
  TableStatus,
} from '../src';

const ALICE = address('JCupk8SMKzCzApb7LbW3LHryrj7ZN9i1sGo6w2cSQLdF');
const BOB = address('SysvarS1otHashes111111111111111111111111111');
const CAROL = address('SysvarC1ock11111111111111111111111111111111');

const FREE = address('11111111111111111111111111111111');

/** Two against one: Alice and Carol on Player, Bob on Banker, a Banker seat free. */
function table(fields: Partial<Table> = {}): Table {
  return {
    discriminator: new Uint8Array(8),
    status: TableStatus.Joined,
    creator: ALICE,
    entry: 1_000_000_000n,
    nonce: 1n,
    feeBps: 1_000,
    sides: Uint8Array.of(2, 2),
    seats: [ALICE, CAROL, FREE, FREE, BOB, FREE, FREE, FREE],
    rounds: 1,
    round: 0,
    targetSlot: 100n,
    drawSlot: 0n,
    slotHash: new Uint8Array(32),
    randomness: new Uint8Array(32),
    playerCards: Uint8Array.of(NO_CARD, NO_CARD, NO_CARD),
    bankerCards: Uint8Array.of(NO_CARD, NO_CARD, NO_CARD),
    outcome: Outcome.Pending,
    pot: 0n,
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

  test("a pot splits 80% to the winners, 10% to the creator and the house's fee", () => {
    expect(tableSplit(4_000_000_000n, 1_000)).toEqual({
      prize: 3_200_000_000n,
      royalty: 400_000_000n,
      fee: 400_000_000n,
    });
    expect(tableSplit(19n, 500)).toEqual({ prize: 18n, royalty: 1n, fee: 0n });
  });

  test('each side has its seats, and a player the side of their seat', () => {
    expect(seatsOf(table(), Side.Player)).toEqual([ALICE, CAROL]);
    expect(seatsOf(table(), Side.Banker)).toEqual([BOB, null]);
    expect(tableSideOf(table(), ALICE)).toBe(Side.Player);
    expect(tableSideOf(table(), BOB)).toBe(Side.Banker);
    expect(tableSideOf(table(), FREE)).toBeNull();
  });

  test('a seat sells while the table is open, and on a dealt one with hands left', () => {
    const open = table({ status: TableStatus.Open });
    expect(isTableJoinable(open, Side.Banker)).toBe(true);
    expect(isTableJoinable(open, Side.Player)).toBe(false);
    expect(isTableJoinable(table(), Side.Banker)).toBe(false);
    const dealt = table({ status: TableStatus.Dealt, round: 1 });
    expect(isTableJoinable(dealt, Side.Player)).toBe(false);
    expect(isTableJoinable({ ...dealt, rounds: 2 }, Side.Player)).toBe(true);
    expect(isTableJoinable({ ...dealt, rounds: 0 }, Side.Player)).toBe(true);
  });

  test('the creator starts early once each side has a player', () => {
    expect(isStartable(table({ status: TableStatus.Open }))).toBe(true);
    expect(
      isStartable(table({ status: TableStatus.Open, seats: [ALICE, CAROL, FREE, FREE, FREE, FREE, FREE, FREE] })),
    ).toBe(false);
    expect(isStartable(table())).toBe(false);
  });

  test('a deal pays the seated players’ purses, listed after its accounts in seat order', async () => {
    const deal = await dealTableInstruction(ALICE, table());
    const purses = await Promise.all([ALICE, CAROL, BOB].map(async (owner) => (await findPursePda({ owner }))[0]));
    expect(deal.accounts.slice(-3).map((account) => account.address)).toEqual(purses);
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

  test('the lobby filters on the status and the creator', () => {
    const bytes = getTableEncoder().encode(table({ status: TableStatus.Dealt }));
    expect(bytes.length).toBe(getTableSize());
    expect(bytes[TABLE_OFFSETS.status]).toBe(TableStatus.Dealt);
    expect(getAddressDecoder().decode(bytes.slice(TABLE_OFFSETS.creator, TABLE_OFFSETS.creator + 32))).toBe(ALICE);
  });
});
