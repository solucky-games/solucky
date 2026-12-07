/**
 * Baccarat, one side against the other: what a table's cards and state
 * mean. The program deals (`programs/solucky/src/baccarat.rs`); these only
 * read what it stored.
 */
import type { Address, TransactionSigner } from '@solana/kit';

import {
  B_A_C_C_A_R_A_T,
  findPursePda,
  getCancelTableInstructionAsync,
  getDealTableInstruction,
  NO_CARD,
  PRUNE_DELAY_SECONDS,
  Side,
  type Table,
  TABLE_MAX_SIDE,
  TABLE_ROYALTY_BPS,
  TableStatus,
} from './generated';
import { seatedAt, withPurses } from './poker';

const DEFAULT_KEY = '11111111111111111111111111111111';

/** Baccarat's game kind: its `Game` holds the minimum stake and the fee. It has tables, never rounds. */
export const BACCARAT = B_A_C_C_A_R_A_T;

const RANKS = 'A23456789TJQK';
const SUITS = 'shdc';

/** A card (0 to 51) as two letters, rank then suit (`'As'`, `'Td'`), or null for a third card not drawn. */
export function cardCode(card: number): string | null {
  return card === NO_CARD ? null : `${RANKS[card % 13]}${SUITS[Math.floor(card / 13)]}`;
}

/** A hand's total: the ace 1, two to nine their number, tens and faces 0, last digit only. */
export function handTotal(cards: ArrayLike<number>): number {
  let total = 0;
  for (const card of Array.from(cards)) if (card !== NO_CARD) total += card % 13 >= 9 ? 0 : (card % 13) + 1;
  return total % 10;
}

/** The seats of a side: Player's from 0, Banker's from `TABLE_MAX_SIDE`, with who sits there or null. */
export function seatsOf(table: Pick<Table, 'sides' | 'seats'>, side: Side): (Address | null)[] {
  const from = side === Side.Player ? 0 : TABLE_MAX_SIDE;
  return table.seats.slice(from, from + table.sides[side]!).map((seat) => (seat === DEFAULT_KEY ? null : seat));
}

/** The side a player has at a table, or null if they are not at it. */
export function tableSideOf(table: Pick<Table, 'seats'>, player: string): Side | null {
  const seat = player === DEFAULT_KEY ? -1 : table.seats.indexOf(player as Address);
  return seat < 0 ? null : seat < TABLE_MAX_SIDE ? Side.Player : Side.Banker;
}

/** A pot's split like the program's `prize_of`: the winning side's prize, the creator's royalty, the house's fee. */
export function tableSplit(pot: bigint, feeBps: number): { prize: bigint; royalty: bigint; fee: bigint } {
  const fee = (pot * BigInt(feeBps)) / 10_000n;
  const royalty = (pot * BigInt(TABLE_ROYALTY_BPS)) / 10_000n;
  return { prize: pot - fee - royalty, royalty, fee };
}

/** Whether a table has hands left to play. */
export function hasRoundsLeft(table: Pick<Table, 'rounds' | 'round'>): boolean {
  return table.rounds === 0 || table.round < table.rounds;
}

/** Whether a side has a seat to sell: on an open table, or on a dealt one with hands left (the first to join opens the next). */
export function isTableJoinable(table: Table, side: Side): boolean {
  if (table.status === TableStatus.Dealt) return hasRoundsLeft(table);
  return table.status === TableStatus.Open && seatsOf(table, side).includes(null);
}

/** Whether the creator can start the hand before the table is full: open, with a player on each side. */
export function isStartable(table: Table): boolean {
  return (
    table.status === TableStatus.Open &&
    [Side.Player, Side.Banker].every((side) => seatsOf(table, side).some((seat) => seat !== null))
  );
}

/** Whether anyone can deal a table now: its hand started, and its pinned slot passed. */
export function isDealable(table: Table, slot: bigint): boolean {
  return table.status === TableStatus.Joined && slot > table.targetSlot;
}

/** Whether anyone can close a table now (`now` in ms, the cluster's clock): its last hand was dealt an hour ago. */
export function isClosable(table: Table, now: number): boolean {
  return table.status === TableStatus.Dealt && now >= Number(table.dealtAt + PRUNE_DELAY_SECONDS) * 1000;
}

type ProgramConfig = { programAddress?: Address };

/** The deal of a table, with the seated players' purses it pays listed after its accounts. */
export async function dealTableInstruction(
  address: Address,
  table: Pick<Table, 'creator' | 'seats'>,
  config?: ProgramConfig,
) {
  const [creatorPurse] = await findPursePda({ owner: table.creator }, config);
  return withPurses(getDealTableInstruction({ table: address, creatorPurse }, config), seatedAt(table), config);
}

/**
 * The creator's cancel of a table, signed by the creator or their browser
 * key: on an open one, the seated players' purses get their entries back.
 */
export async function cancelTableInstruction(
  address: Address,
  table: Pick<Table, 'creator' | 'status' | 'seats'>,
  signer: TransactionSigner,
  config?: ProgramConfig,
) {
  const [purse] = await findPursePda({ owner: table.creator }, config);
  const cancel = await getCancelTableInstructionAsync({ signer, purse, table: address }, config);
  // After a deal the seats are that hand's players, already paid.
  return withPurses(cancel, table.status === TableStatus.Open ? seatedAt(table) : [], config);
}
