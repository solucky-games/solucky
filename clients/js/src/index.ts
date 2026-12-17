/**
 * TypeScript client for the S☉Lucky program, built on @solana/kit.
 *
 * `./generated` is produced by Codama from idl/solucky.json (`bun run codegen`);
 * the other modules are hand-written helpers.
 *
 * Copyright (c) 2022-2026 Nexow, Inc. (https://nexow.studio). MIT License.
 */
import { ROULETTE_MAX_NUMBER } from './generated';
import { GameKind } from './time';

export * from './generated';
export * from './baccarat';
export * from './batch';
export * from './blackjack';
export * from './chips';
export * from './country';
export * from './draw';
export * from './endpoint';
export * from './errors';
export * from './poker';
export * from './pyth';
export * from './queens';
export * from './queries';
export * from './results';
export * from './roulette';
export * from './settle';
export * from './time';

/** Lamports in one SOL. */
export const LAMPORTS_PER_SOL = 1_000_000_000n;

/** Lamports as a SOL number, for display. */
export function lamportsToSol(lamports: bigint | number): number {
  return Number(lamports) / Number(LAMPORTS_PER_SOL);
}

/** Share of the pot paid to the treasury, rounded down like the program. */
export function feeFor(pot: bigint, feeBps: number): bigint {
  return (pot * BigInt(feeBps)) / 10_000n;
}

/** The winner's 80% of a lottery pot, rounded down like the program. */
export function prizeFor(pot: bigint): bigint {
  return (pot * 8_000n) / 10_000n;
}

/** What a lottery pot leaves for the game's next round: what the winner and the house fee don't take. */
export function carryFor(pot: bigint, feeBps: number): bigint {
  return pot - prizeFor(pot) - feeFor(pot, feeBps);
}

/**
 * The highest number a game's new round takes: the end of the roulette's
 * wheel, or the config's `maxNumber` for the others.
 */
export function maxNumberFor(kind: number, configMax: number): number {
  return kind === GameKind.Roulette ? ROULETTE_MAX_NUMBER : configMax;
}

/**
 * The part of a game's carry that joins its next round drawn: the whole
 * carry. The roulette's is its jackpot, which only a spin that hits it pays
 * (`jackpotFor`).
 */
export function carryInFor(kind: number, carry: bigint): bigint {
  return kind === GameKind.Roulette ? 0n : carry;
}
