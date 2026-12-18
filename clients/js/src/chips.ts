/**
 * Chips, mirrored from the program (`constants.rs`, `utils.rs`): the chests
 * the cashier sells, the Pyth SOL/USD price it trades at, and what a chest
 * costs or a sale pays, rounded like the program.
 */
import {
  AccountRole,
  address,
  type AccountMeta,
  type AccountSignerMeta,
  type Address,
  getStructEncoder,
  getU32Encoder,
  getU64Encoder,
  type Instruction,
  type ReadonlyUint8Array,
  type TransactionSigner,
} from '@solana/kit';

import { CHIPS_PER_USD, PRICE_MAX_AGE_SECONDS, PRICE_MAX_CONF_BPS, SELL_FEE_BPS } from './generated';

/** Pyth's SOL/USD `PriceUpdateV2` account (the sponsored feed), the same on Mainnet and Devnet. */
export const SOL_USD_PRICE = address('7UVimffxr9ow1uXYxsr4LHAcV58mLzhmwaeKvJ1pjLiE');
/** The program that writes it, Pyth's receiver. */
export const PYTH_RECEIVER = address('rec5EKMGg6MxZYaMdyBfgwp4d5rB9T1VQH5pJv5LtFJ');
/** Pyth's SOL/USD feed id, in hex. */
export const SOL_USD_FEED_ID = 'ef0d8b6fda2ceba41da15d4095d1da392a0d2f8ed0c6c7bc0f4cfac8c280b56d';

/** A chest: its chips, of which `cash` can be sold back; the rest, its discount, is bonus. */
export type Chest = { id: number; chips: bigint; cash: bigint; bonus: bigint };

/**
 * The chests by id: chest `id` is on sale while bit `id` of `Cashier.chests`
 * is set. The 50,000 and 500,000 came after the first seven (7 and 8): sort
 * by `chips` to show them in order.
 */
export const CHESTS: readonly Chest[] = (
  [
    [10n, 10n],
    [100n, 100n],
    [1_000n, 900n],
    [10_000n, 8_000n],
    [100_000n, 70_000n],
    [1_000_000n, 600_000n],
    [10_000_000n, 5_000_000n],
    [50_000n, 37_500n],
    [500_000n, 325_000n],
  ] as const
).map(([chips, cash], id) => ({ id, chips, cash, bonus: chips - cash }));

/** Whether the cashier's `chests` put chest `id` on sale. */
export function onSale(chests: number, id: number): boolean {
  return ((chests >> id) & 1) === 1;
}

/** A chest's discount in percent: the share of its chips that are bonus. */
export function discountOf(chest: Chest): number {
  return Number((chest.bonus * 100n) / chest.chips);
}

/** What chips are worth in US dollars. */
export function chipsToUsd(chips: bigint | number): number {
  return Number(chips) / Number(CHIPS_PER_USD);
}

/** Pyth's SOL/USD price: `price` and `conf` in units of 10^`exponent` dollars. */
export type SolPrice = { price: bigint; conf: bigint; exponent: number; publishTime: bigint };

/** Reads a `PriceUpdateV2` account like the program does, or null if the program refuses it at any time. */
export function readSolPrice(data: ReadonlyUint8Array): SolPrice | null {
  // A Partial update would carry one more byte, its signature count.
  if (data.length < 101 || data[40] !== 1) return null;
  const feed = Array.from(data.subarray(41, 73), (byte) => byte.toString(16).padStart(2, '0')).join('');
  if (feed !== SOL_USD_FEED_ID) return null;
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const price = view.getBigInt64(73, true);
  const exponent = view.getInt32(89, true);
  if (price <= 0n || exponent < -12 || exponent > 0) return null;
  return { price, conf: view.getBigUint64(81, true), exponent, publishTime: view.getBigInt64(93, true) };
}

/** Why the cashier refuses to trade at `price` at cluster time `now`, or null if it trades. */
export function priceProblem(price: SolPrice, now: bigint): 'stale' | 'uncertain' | null {
  if (now - price.publishTime > PRICE_MAX_AGE_SECONDS) return 'stale';
  if (price.conf * 10_000n > price.price * BigInt(PRICE_MAX_CONF_BPS)) return 'uncertain';
  return null;
}

/** The price in dollars, for display. */
export function solUsd(price: SolPrice): number {
  return Number(price.price) * 10 ** price.exponent;
}

function lamports(chips: bigint, bps: bigint, price: bigint, exponent: number, up: boolean): bigint {
  const numerator = chips * bps * 10n ** BigInt(9 - exponent);
  const denominator = price * CHIPS_PER_USD * 10_000n;
  return up ? (numerator + denominator - 1n) / denominator : numerator / denominator;
}

/** What a chest costs: its cash chips' dollars at the bid (price less confidence), rounded up. */
export function chestLamports(chest: Chest, price: SolPrice): bigint {
  return lamports(chest.cash, 10_000n, price.price - price.conf, price.exponent, true);
}

/** What selling `chips` pays: their dollars less the cashier's 10%, at the ask (price plus confidence), rounded down. */
export function sellLamports(chips: bigint, price: SolPrice): bigint {
  return lamports(chips, 10_000n - BigInt(SELL_FEE_BPS), price.price + price.conf, price.exponent, false);
}

/** A fully verified `PriceUpdateV2` account's data, for a local chain or a test. */
export function encodeSolPrice(price: SolPrice): Uint8Array {
  const data = new Uint8Array(134);
  const view = new DataView(data.buffer);
  data.set([34, 241, 35, 99, 157, 126, 244, 205]);
  data[40] = 1;
  data.set(
    SOL_USD_FEED_ID.match(/../g)!.map((byte) => parseInt(byte, 16)),
    41,
  );
  view.setBigInt64(73, price.price, true);
  view.setBigUint64(81, price.conf, true);
  view.setInt32(89, price.exponent, true);
  view.setBigInt64(93, price.publishTime, true);
  view.setBigInt64(101, price.publishTime, true);
  return data;
}

const SYSTEM_PROGRAM_ADDRESS = address('11111111111111111111111111111111');
const TRANSFER = 2;

/** A plain SOL transfer (the System program's `Transfer`): the float a browser key pays network fees from. */
export function getTransferSolInstruction(input: {
  source: TransactionSigner;
  destination: Address;
  amount: bigint;
}): Instruction<string, readonly [AccountSignerMeta, AccountMeta]> & { data: Uint8Array } {
  const data = getStructEncoder([
    ['instruction', getU32Encoder()],
    ['amount', getU64Encoder()],
  ]).encode({ instruction: TRANSFER, amount: input.amount }) as Uint8Array;
  return {
    programAddress: SYSTEM_PROGRAM_ADDRESS,
    accounts: [
      { address: input.source.address, role: AccountRole.WRITABLE_SIGNER, signer: input.source },
      { address: input.destination, role: AccountRole.WRITABLE },
    ],
    data,
  };
}
