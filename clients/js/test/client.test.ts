import { describe, expect, test } from 'bun:test';
import {
  AccountRole,
  address,
  appendTransactionMessageInstruction,
  type Blockhash,
  createTransactionMessage,
  generateKeyPairSigner,
  getTransactionMessageSize,
  pipe,
  setTransactionMessageComputeUnitLimit,
  setTransactionMessageComputeUnitPrice,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  getAddressDecoder,
  getAddressEncoder,
  getBase64Decoder,
  getSolanaErrorFromTransactionError,
  SOLANA_ERROR__BLOCK_HEIGHT_EXCEEDED,
  SOLANA_ERROR__INSTRUCTION_ERROR__CUSTOM,
  SOLANA_ERROR__RPC__TRANSPORT_HTTP_ERROR,
  SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_COMPUTE_LIMIT,
  SolanaError,
} from '@solana/kit';
import { getSysvarSlotHashesEncoder } from '@solana/sysvars';

import {
  carryFor,
  carryInFor,
  chunk,
  bankRoom,
  closestNumber,
  emptyBoard,
  hitsJackpot,
  jackpotFor,
  maskOf,
  oddsOf,
  oddsWin,
  stakeEntries,
  winsOf,
  computeRandomness,
  countryFromBytes,
  countryToBytes,
  describeError,
  drawnNumber,
  errorReason,
  feeFor,
  fetchPendingRounds,
  fetchRoundHeader,
  findGamePda,
  findRoundPda,
  findPursePda,
  findTicketPda,
  flagEmoji,
  formatCountdown,
  formatPeriod,
  gameFromSlug,
  GameKind,
  getRoundDecoder,
  getRoundEncoder,
  getBuyTicketsWithTicketsInstruction,
  getRoundSize,
  getTicketEncoder,
  getTicketSize,
  getTransferSolInstruction,
  guessOutcome,
  isPinnedSlotExpired,
  isPrunable,
  lamportsToSol,
  MAX_TICKETS_PER_TRANSACTION,
  msUntilClose,
  parsePeriod,
  periodEnd,
  periodOf,
  periodStart,
  prizeFor,
  readBoard,
  roundNumbers,
  RoundStatus,
  SOLUCKY_ERROR__PAUSED,
  SOLUCKY_PROGRAM_ADDRESS,
  TICKET_OFFSETS,
  ROUND_OFFSETS,
  isDue,
  winShare,
} from '../src';

const { Daily, Hourly, Guess, Roulette } = GameKind;

describe('time', () => {
  test('daily rounds follow UTC midnight', () => {
    expect(periodOf(Daily, 0)).toBe(0);
    expect(periodOf(Daily, Date.UTC(2026, 9, 20, 23, 59, 59))).toBe(periodOf(Daily, Date.UTC(2026, 9, 20)));
    expect(periodOf(Daily, Date.UTC(2026, 9, 21))).toBe(periodOf(Daily, Date.UTC(2026, 9, 20)) + 1);
    const day = periodOf(Daily, Date.UTC(2026, 9, 20, 12));
    expect(formatPeriod(Daily, day)).toBe('2026-10-20');
    expect(parsePeriod(Daily, '2026-10-20')).toBe(day);
    expect(parsePeriod(Daily, '20-10-2026')).toBeNull();
    expect(periodStart(Daily, day).toISOString()).toBe('2026-10-20T00:00:00.000Z');
    expect(periodEnd(Daily, day).toISOString()).toBe('2026-10-21T00:00:00.000Z');
  });

  test('hourly rounds follow the UTC hour', () => {
    const hour = periodOf(Hourly, Date.UTC(2026, 9, 20, 14, 59, 59));
    expect(hour).toBe(periodOf(Daily, Date.UTC(2026, 9, 20)) * 24 + 14);
    expect(formatPeriod(Hourly, hour)).toBe('2026-10-20T14');
    expect(parsePeriod(Hourly, '2026-10-20T14')).toBe(hour);
    expect(parsePeriod(Hourly, '2026-10-20')).toBeNull();
    expect(periodEnd(Hourly, hour).toISOString()).toBe('2026-10-20T15:00:00.000Z');
  });

  test('roulette rounds follow the UTC minute', () => {
    const minute = periodOf(Roulette, Date.UTC(2026, 9, 20, 14, 5, 59));
    expect(minute).toBe(periodOf(Hourly, Date.UTC(2026, 9, 20, 14)) * 60 + 5);
    expect(formatPeriod(Roulette, minute)).toBe('2026-10-20T14:05');
    expect(parsePeriod(Roulette, '2026-10-20T14:05')).toBe(minute);
    expect(parsePeriod(Roulette, '2026-10-20T14')).toBeNull();
    expect(parsePeriod(Roulette, '2026-10-20T14:5')).toBeNull();
    expect(parsePeriod(Daily, '2026-02-30')).toBeNull();
    expect(periodEnd(Roulette, minute).toISOString()).toBe('2026-10-20T14:06:00.000Z');
    expect(msUntilClose(Roulette, minute, Date.UTC(2026, 9, 20, 14, 5, 45))).toBe(15_000);
    expect(gameFromSlug('roulette')).toBe(Roulette);
  });

  test('guess rounds are numbered', () => {
    expect(formatPeriod(Guess, 12)).toBe('12');
    expect(parsePeriod(Guess, '12')).toBe(12);
    expect(parsePeriod(Guess, '2026-10-20')).toBeNull();
    expect(parsePeriod(Guess, '4294967295')).toBe(4_294_967_295);
    expect(parsePeriod(Guess, '4294967296')).toBeNull();
    expect(gameFromSlug('hourly')).toBe(Hourly);
    expect(gameFromSlug('weekly')).toBeNull();
  });

  test('countdown to the end of a round', () => {
    const day = periodOf(Daily, Date.UTC(2026, 9, 20));
    expect(msUntilClose(Daily, day, Date.UTC(2026, 9, 20, 22, 58, 30))).toBe(3_690_000);
    expect(msUntilClose(Daily, day, Date.UTC(2026, 9, 21, 1))).toBe(0);
    const hour = periodOf(Hourly, Date.UTC(2026, 9, 20, 14));
    expect(msUntilClose(Hourly, hour, Date.UTC(2026, 9, 20, 14, 59, 30))).toBe(30_000);
    expect(formatCountdown(3_690_000)).toBe('01h 01m 30s');
    expect(formatCountdown(-5)).toBe('00h 00m 00s');
  });
});

describe('country', () => {
  test('round trips ISO codes', () => {
    expect([...countryToBytes('es')]).toEqual([69, 83]);
    expect(countryFromBytes(countryToBytes('ES'))).toBe('ES');
    expect([...countryToBytes('ESP')]).toEqual([0, 0]);
    expect([...countryToBytes(null)]).toEqual([0, 0]);
    expect(countryFromBytes([0, 0])).toBeNull();
  });

  test('flags', () => {
    expect(flagEmoji('ES')).toBe('🇪🇸');
    expect(flagEmoji('JP')).toBe('🇯🇵');
    expect(flagEmoji(null)).toBe('🏴‍☠️');
  });
});

describe('draw', () => {
  // Vector computed independently with Python's hashlib.
  test('randomness matches the program formula', async () => {
    const round = address('cGfHiC6Kgg3FpFZvgwGcswsCRtp4aBP2fzuXRQPizuN');
    expect([...getAddressEncoder().encode(round)]).toEqual(new Array(32).fill(9));
    const randomness = await computeRandomness({
      entropy: Uint8Array.from({ length: 32 }, (_, i) => i),
      slotHash: new Uint8Array(32).fill(7),
      slot: 123_456_789n,
      round,
    });
    expect(Buffer.from(randomness).toString('hex')).toBe(
      '50f5b833ca7be1352d9cac36a9d19459bbdc1b1fbcda345f1c4f58db03ecb6bc',
    );
    // Its first 8 bytes as a u64 LE: 0x35e17bca33b8f550.
    expect(drawnNumber(randomness, 21_000_000)).toBe(Number(0x35e17bca33b8f550n % 21_000_001n));
    expect(drawnNumber(randomness, 6)).toBe(2);
  });

  test('the closest number wins, ties go to the lower one', () => {
    expect(closestNumber([10, 20, 40], 15)).toBe(10);
    expect(closestNumber([40, 20, 10], 16)).toBe(20);
    expect(closestNumber([10, 20, 40], 0)).toBe(10);
    expect(closestNumber([10, 20, 40], 21_000_000)).toBe(40);
    expect(closestNumber([], 1)).toBeNull();
  });

  test('a ticket wins the share of the range closest to it', () => {
    // Numbers 0..100; tickets 10, 20 and 40: 10 takes 0-15, 20 takes 16-30, 40 takes 31-100.
    expect(winShare([40, 10, 20], new Set([10]), 100)).toBeCloseTo(16 / 101);
    expect(winShare([10, 20, 40], new Set([20]), 100)).toBeCloseTo(15 / 101);
    expect(winShare([10, 20, 40], new Set([40]), 100)).toBeCloseTo(70 / 101);
    expect(winShare([10, 20, 40], new Set([10, 20, 40]), 100)).toBe(1);
    expect(winShare([7], new Set([7]), 100)).toBe(1);
    expect(winShare([7], new Set(), 100)).toBe(0);
    // Each share agrees with the closest-number rule, number by number.
    const tickets = [3, 9, 10, 50];
    for (const t of tickets) {
      let wins = 0;
      for (let target = 0; target <= 60; target++) if (closestNumber(tickets, target) === t) wins++;
      expect(winShare(tickets, new Set([t]), 60)).toBeCloseTo(wins / 61);
    }
  });

  test('the roulette pays the fair odds less the edge, like the program', () => {
    // Same vectors as the program's `odds_pay_the_fair_multiple_less_the_edge`.
    expect(oddsWin(100n, 1, 200)).toBe(9_800n);
    expect(oddsWin(100n, 50, 200)).toBe(196n);
    expect(oddsWin(100n, 33, 200)).toBe(296n);
    expect(oddsWin(7n, 1, 0)).toBe(700n);
    expect(oddsWin(100n, 100, 200)).toBe(98n);
    expect(oddsOf(1, 200)).toBe(98);
    expect(oddsOf(50, 200)).toBeCloseTo(1.96);
  });

  test('a board is read after the round, and old rounds have none', () => {
    const data = new Uint8Array(getRoundSize() + 832);
    const view = new DataView(data.buffer, getRoundSize());
    view.setBigUint64(7 * 8, 9n, true);
    view.setBigUint64(800, 12n, true);
    view.setBigUint64(808, 3n, true);
    view.setBigUint64(816, 40n, true);
    view.setBigUint64(824, 4n, true);
    const board = readBoard(data)!;
    expect([board.owed[7], board.owed[8], board.worst, board.paid]).toEqual([9n, 0n, 12n, 3n]);
    expect([board.jackpot, board.jackpotBonus]).toEqual([40n, 4n]);
    expect(emptyBoard().owed).toHaveLength(100);
    // The board before the bank, and none at all.
    expect(readBoard(new Uint8Array(getRoundSize() + 1216))).toBeNull();
    expect(readBoard(data.slice(0, getRoundSize() + 8))).toBeNull();
  });

  test('a slip becomes one entry for each set of numbers, and wins what the program adds up', () => {
    expect(maskOf([0, 1, 99])).toBe((1n << 99n) | 3n);
    const entries = stakeEntries([
      { numbers: [1, 3], stake: 5n },
      { numbers: [4], stake: 7n },
      { numbers: [3, 1], stake: 5n },
      { numbers: [9], stake: 0n },
    ]);
    expect(entries).toEqual([
      { mask: 0b1010n, stake: 10n },
      { mask: 0b10000n, stake: 7n },
    ]);
    const wins = winsOf(entries, 200);
    expect([wins[1], wins[3], wins[4], wins[0]]).toEqual([490n, 490n, 686n, 0n]);
  });

  test('the bank may owe all its chips, and a jackpot hit pays 90%', () => {
    expect(bankRoom({ chips: 10_000n, held: 300n })).toBe(9_700n);
    expect(bankRoom({ chips: 10_000n, held: 12_000n })).toBe(0n);
    expect(jackpotFor(1_000n)).toBe(900n);
    expect(jackpotFor(9n)).toBe(8n);
    expect(prizeFor(1_001n)).toBe(800n);
    expect(carryFor(1_000n, 500)).toBe(150n);
    expect(carryInFor(Roulette, 1_000n)).toBe(0n);
    expect(carryInFor(Daily, 1_000n)).toBe(1_000n);
    const randomness = (y: bigint) => {
      const data = new Uint8Array(32);
      new DataView(data.buffer).setBigUint64(8, y, true);
      return data;
    };
    expect(hitsJackpot(randomness(2_880n))).toBe(true);
    expect(hitsJackpot(randomness(0n))).toBe(true);
    expect(hitsJackpot(randomness(1_441n))).toBe(false);
  });

  test('guess batches hit with odds batch / numbers left', () => {
    const bytes = (x: bigint) => {
      const data = new Uint8Array(32);
      new DataView(data.buffer).setBigUint64(0, x, true);
      return data;
    };
    // Same vectors as the program: 11 numbers, 3 already wrong, 2 in the batch.
    expect(guessOutcome(bytes(0n), 3, 5, 10)).toBe(3);
    expect(guessOutcome(bytes(1n), 3, 5, 10)).toBe(4);
    expect(guessOutcome(bytes(2n), 3, 5, 10)).toBeNull();
    expect(guessOutcome(bytes(8n), 3, 5, 10)).toBe(3);
    expect(guessOutcome(bytes(2n ** 64n - 1n), 9, 11, 10)).toBe(10);
  });
});

describe('pinned slot expiry', () => {
  /** A fake RPC serving a SlotHashes sysvar that remembers `slots` (newest first). */
  function rpcWithSlotHashes(slots: bigint[]) {
    const hash = '11111111111111111111111111111111' as Blockhash;
    const data = getSysvarSlotHashesEncoder().encode(slots.map((slot) => ({ slot, hash })));
    const value = {
      data: [getBase64Decoder().decode(data), 'base64'],
      executable: false,
      lamports: 1n,
      owner: 'Sysvar1111111111111111111111111111111111111',
      space: BigInt(data.length),
    };
    return { getAccountInfo: () => ({ send: async () => ({ value }) }) } as never;
  }

  test('mirrors the program rule', async () => {
    const rpc = rpcWithSlotHashes([105n, 104n, 101n]);
    expect(await isPinnedSlotExpired(rpc, 101n)).toBe(false);
    expect(await isPinnedSlotExpired(rpc, 103n)).toBe(false);
    expect(await isPinnedSlotExpired(rpc, 200n)).toBe(false);
    expect(await isPinnedSlotExpired(rpc, 100n)).toBe(true);
  });
});

describe('accounts', () => {
  test('ticket field offsets match the account layout', () => {
    const round = address('cGfHiC6Kgg3FpFZvgwGcswsCRtp4aBP2fzuXRQPizuN');
    const owner = address('11111111111111111111111111111112');
    const data = getTicketEncoder().encode({
      round,
      owner,
      number: 0x01020304,
      index: 0x0a0b0c0d,
      country: countryToBytes('ES'),
      createdAt: 0n,
      bump: 255,
    });
    expect(data.length).toBe(getTicketSize());
    expect([...data.slice(TICKET_OFFSETS.round, TICKET_OFFSETS.round + 32)]).toEqual(new Array(32).fill(9));
    expect([...data.slice(TICKET_OFFSETS.owner, TICKET_OFFSETS.owner + 32)]).toEqual([
      ...getAddressEncoder().encode(owner),
    ]);
    expect([...data.slice(TICKET_OFFSETS.number, TICKET_OFFSETS.number + 4)]).toEqual([4, 3, 2, 1]);
    expect([...data.slice(TICKET_OFFSETS.index, TICKET_OFFSETS.index + 4)]).toEqual([13, 12, 11, 10]);
  });

  test('lottery rounds store their sorted numbers after their fields', () => {
    const fields = getRoundEncoder().encode({
      kind: Daily,
      period: 20_000,
      status: RoundStatus.Open,
      ticketPrice: 0n,
      feeBps: 0,
      maxNumber: 0,
      ticketCount: 3,
      pot: 0n,
      entropy: new Uint8Array(32),
      targetSlot: 0n,
      checked: 0,
      sealedCount: 0,
      drawSlot: 0n,
      slotHash: new Uint8Array(32),
      randomness: new Uint8Array(32),
      drawnNumber: 0,
      winningIndex: 0,
      winningNumber: 0,
      winner: address('11111111111111111111111111111111'),
      winnerCountry: new Uint8Array(2),
      payout: 0n,
      fee: 0n,
      bonus: 0n,
      payoutBonus: 0n,
      bump: 255,
    });
    expect(fields.length).toBe(getRoundSize());
    // The kind byte follows the discriminator, where `fetchRounds` filters on it.
    expect(fields[ROUND_OFFSETS.kind]).toBe(Daily);
    // `fetchWins` filters on the winner's 32 bytes.
    const winner = address('JCupk8SMKzCzApb7LbW3LHryrj7ZN9i1sGo6w2cSQLdF');
    const won = getRoundEncoder().encode({ ...getRoundDecoder().decode(fields), winner });
    expect(getAddressDecoder().decode(won.slice(ROUND_OFFSETS.winner, ROUND_OFFSETS.winner + 32))).toBe(winner);
    const data = new Uint8Array([...fields, 7, 0, 0, 0, 0x40, 0x6f, 0x40, 0x01]);
    expect(roundNumbers(data)).toEqual([7, 21_000_000]);
    expect(roundNumbers(fields)).toEqual([]);
  });

  test('one scan finds the rounds that need a step, newest first', async () => {
    const header = getRoundEncoder().encode({
      kind: Daily,
      period: 20_758,
      status: RoundStatus.Open,
      ticketPrice: 100_000_000n,
      feeBps: 500,
      maxNumber: 21_000_000,
      ticketCount: 2,
      pot: 200_000_000n,
      entropy: new Uint8Array(32),
      targetSlot: 0n,
      checked: 0,
      sealedCount: 0,
      drawSlot: 0n,
      slotHash: new Uint8Array(32),
      randomness: new Uint8Array(32),
      drawnNumber: 0,
      winningIndex: 0,
      winningNumber: 0,
      winner: address('11111111111111111111111111111111'),
      winnerCountry: new Uint8Array(2),
      payout: 0n,
      fee: 0n,
      bonus: 0n,
      payoutBonus: 0n,
      bump: 254,
    });
    const statuses = [RoundStatus.Open, RoundStatus.Settled, RoundStatus.Closed, RoundStatus.Drawn];
    let scans = 0;
    const rpc = {
      getProgramAccounts: () => {
        scans++;
        return {
          send: async () =>
            statuses.map((status, period) => ({
              pubkey: SOLUCKY_PROGRAM_ADDRESS,
              account: {
                data: [
                  getBase64Decoder().decode(
                    getRoundEncoder().encode({ ...getRoundDecoder().decode(header), status, period }),
                  ),
                  'base64',
                ],
                executable: false,
                lamports: 1n,
                owner: SOLUCKY_PROGRAM_ADDRESS,
                space: BigInt(header.length),
              },
            })),
        };
      },
    };
    const pending = await fetchPendingRounds(rpc as never);
    expect(pending.map(({ data }) => data.status)).toEqual([RoundStatus.Drawn, RoundStatus.Closed, RoundStatus.Open]);
    expect(scans).toBe(1);
  });

  test('a page reads only the round header, not the sorted numbers', async () => {
    const header = getRoundEncoder().encode({
      kind: Daily,
      period: 20_758,
      status: RoundStatus.Open,
      ticketPrice: 100_000_000n,
      feeBps: 500,
      maxNumber: 21_000_000,
      ticketCount: 2,
      pot: 200_000_000n,
      entropy: new Uint8Array(32),
      targetSlot: 0n,
      checked: 0,
      sealedCount: 0,
      drawSlot: 0n,
      slotHash: new Uint8Array(32),
      randomness: new Uint8Array(32),
      drawnNumber: 0,
      winningIndex: 0,
      winningNumber: 0,
      winner: address('11111111111111111111111111111111'),
      winnerCountry: new Uint8Array(2),
      payout: 0n,
      fee: 0n,
      bonus: 0n,
      payoutBonus: 0n,
      bump: 254,
    });
    const asked: unknown[] = [];
    const rpc = {
      getAccountInfo: (_address: string, config: unknown) => {
        asked.push(config);
        return {
          send: async () => ({
            value: {
              data: [getBase64Decoder().decode(header), 'base64'],
              executable: false,
              lamports: 1n,
              owner: SOLUCKY_PROGRAM_ADDRESS,
              space: BigInt(header.length + 8),
            },
          }),
        };
      },
    };
    const [roundAddress] = await findRoundPda({ kind: Daily, period: 20_758 });
    const round = await fetchRoundHeader(rpc as never, roundAddress);
    expect(round.exists && round.data.pot).toBe(200_000_000n);
    expect(asked[0]).toMatchObject({ dataSlice: { offset: 0, length: getRoundSize() } });

    const missing = { getAccountInfo: () => ({ send: async () => ({ value: null }) }) };
    expect((await fetchRoundHeader(missing as never, roundAddress)).exists).toBe(false);
  });

  test('PDA seeds match the program: fixed addresses on the deployed program', async () => {
    // Seeds: "round", kind as one byte, period as u32 LE (programs/solucky/src/instructions/buy_ticket.rs).
    const [round] = await findRoundPda({ kind: Daily, period: 20_758 });
    expect(round).toBe(address('A7oEkRPzkQzy1KZ6TUGwQ2d5Pyj4qQebyW5mGNPyZiHF'));
    const [game] = await findGamePda({ kind: Guess });
    expect(game).toBe(address('5riz7aRaC9627qZ33X7eSk5WxvxX1ZnFks5VVkymFMd9'));
  });

  test('PDAs are derived from the game, the period and the number', async () => {
    const [roundA] = await findRoundPda({ kind: Daily, period: 20_000 });
    const [roundB] = await findRoundPda({ kind: Daily, period: 20_001 });
    const [roundC] = await findRoundPda({ kind: Hourly, period: 20_000 });
    expect(new Set([roundA, roundB, roundC]).size).toBe(3);
    const [ticketA] = await findTicketPda({ round: roundA, number: 7 });
    const [ticketB] = await findTicketPda({ round: roundA, number: 8 });
    expect(ticketA).not.toBe(ticketB);
    const [gameA] = await findGamePda({ kind: Daily });
    const [gameB] = await findGamePda({ kind: Guess });
    expect(gameA).not.toBe(gameB);
  });
});

test('money helpers', () => {
  expect(lamportsToSol(1_500_000_000n)).toBe(1.5);
  expect(feeFor(1_000n, 500)).toBe(50n);
  expect(feeFor(999n, 1)).toBe(0n);
  // 80% to the winner, 5% to the house, 15% to the next round.
  expect(prizeFor(1_000n)).toBe(800n);
  expect(carryFor(1_000n, 500)).toBe(150n);
  expect(carryFor(9n, 0)).toBe(2n);
});

describe('errors', () => {
  const failed = (code: number) =>
    new Error('Transaction simulation failed', {
      cause: new SolanaError(SOLANA_ERROR__INSTRUCTION_ERROR__CUSTOM, { code, index: 1 }),
    });

  test('tell program, system and wallet errors apart', () => {
    expect(errorReason(failed(6004))).toEqual({ kind: 'program', code: SOLUCKY_ERROR__PAUSED });
    expect(errorReason(failed(0))).toEqual({ kind: 'number-taken' });
    expect(errorReason(failed(1))).toEqual({ kind: 'insufficient-funds' });
    expect(errorReason(new Error('Unexpected error'))).toEqual({ kind: 'wallet-failed' });
    const http = (statusCode: number) =>
      new SolanaError(SOLANA_ERROR__RPC__TRANSPORT_HTTP_ERROR, { headers: new Headers(), message: '', statusCode });
    expect(errorReason(new Error('load failed', { cause: http(429) }))).toEqual({ kind: 'rate-limited' });
    expect(errorReason(http(403))).toEqual({ kind: 'rpc-http', status: 403 });
    expect(describeError(http(429))).toMatch(/rate-limiting requests \(HTTP 429\)/);
    expect(errorReason(new Error('boom'))).toEqual({ kind: 'other', message: 'boom' });
  });

  test('explain a wallet without SOL, on another cluster, or an app out of date', () => {
    // A 0-SOL fee payer fails the compute-unit estimate with AccountNotFound.
    const unfunded = new SolanaError(SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_COMPUTE_LIMIT, {
      cause: getSolanaErrorFromTransactionError('AccountNotFound'),
      unitsConsumed: 0,
    } as never);
    expect(errorReason(unfunded)).toEqual({ kind: 'no-sol' });
    expect(errorReason(getSolanaErrorFromTransactionError('BlockhashNotFound'))).toEqual({ kind: 'wrong-cluster' });
    expect(errorReason(getSolanaErrorFromTransactionError('ProgramAccountNotFound'))).toEqual({
      kind: 'wrong-cluster',
    });
    expect(errorReason(new Error('Transaction simulation failed: Blockhash not found'))).toEqual({
      kind: 'wrong-cluster',
    });
    expect(errorReason(failed(3012))).toEqual({ kind: 'not-set-up' });
    expect(errorReason(failed(4100))).toEqual({ kind: 'outdated' });
    expect(errorReason(failed(2006))).toEqual({ kind: 'outdated' });
    const expired = new SolanaError(SOLANA_ERROR__BLOCK_HEIGHT_EXCEEDED, {
      currentBlockHeight: 10n,
      lastValidBlockHeight: 9n,
    });
    expect(errorReason(new Error('send failed', { cause: expired }))).toEqual({ kind: 'expired' });
    expect(describeError(unfunded)).toMatch(/no SOL on this network/);
  });

  test('describe them in English', () => {
    expect(describeError(failed(6004))).toBe('New rounds are paused.');
    expect(describeError(failed(0))).toMatch(/already holds this number in this round/);
    expect(describeError(new Error(''))).toBe('Something went wrong.');
  });
});

describe('batches', () => {
  test('chunk numbers into transactions', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunk([], 2)).toEqual([]);
    expect(chunk(Array.from({ length: 30 }, (_, i) => i)).map((run) => run.length)).toEqual([20, 10]);
  });

  test('a batch carries one writable ticket account per number, in order', async () => {
    const buyer = await generateKeyPairSigner();
    const numbers = [9, 3, 120_293];
    const instruction = await getBuyTicketsWithTicketsInstruction({
      buyer,
      kind: Daily,
      period: 20_000,
      numbers,
      country: countryToBytes('ES'),
      maxPrice: 100_000_000n,
    });
    const [[round], [purse]] = await Promise.all([
      findRoundPda({ kind: Daily, period: 20_000 }),
      findPursePda({ owner: buyer.address }),
    ]);
    const accounts = instruction.accounts ?? [];
    expect(accounts).toHaveLength(7 + numbers.length);
    // The buyer's own purse pays.
    expect(accounts[1]!.address).toBe(purse);
    expect(accounts[5]!.address).toBe(round);
    for (const [i, number] of numbers.entries()) {
      const [ticket] = await findTicketPda({ round, number });
      expect(accounts[7 + i]).toEqual({ address: ticket, role: AccountRole.WRITABLE });
    }
  });

  test('the most numbers per transaction fit with a wallet’s compute budget', async () => {
    const key = await generateKeyPairSigner();
    const owner = (await generateKeyPairSigner()).address;
    // Signed by the owner, or by the browser key their purse lets play.
    for (const forOwner of [undefined, owner]) {
      const instruction = await getBuyTicketsWithTicketsInstruction({
        buyer: key,
        owner: forOwner,
        kind: Guess,
        period: 4_000_000_000,
        numbers: Array.from({ length: MAX_TICKETS_PER_TRANSACTION }, (_, i) => 21_000_000 - i),
        country: countryToBytes('ES'),
        maxPrice: 100_000_000n,
      });
      const message = pipe(
        createTransactionMessage({ version: 0 }),
        (m) => setTransactionMessageFeePayerSigner(key, m),
        (m) =>
          setTransactionMessageLifetimeUsingBlockhash(
            { blockhash: '11111111111111111111111111111111' as Blockhash, lastValidBlockHeight: 0n },
            m,
          ),
        (m) => appendTransactionMessageInstruction(instruction, m),
        // What Kit's estimate and a wallet's priority fee add.
        (m) => setTransactionMessageComputeUnitLimit(1_400_000, m),
        (m) => setTransactionMessageComputeUnitPrice(1_000_000n, m),
      );
      expect(getTransactionMessageSize(message)).toBeLessThanOrEqual(1_232);
    }
  });

  test('a SOL transfer matches the System program’s layout', async () => {
    const source = await generateKeyPairSigner();
    const destination = address('So11111111111111111111111111111111111111112');
    const instruction = getTransferSolInstruction({ source, destination, amount: 10_000_000n });
    expect(instruction.programAddress).toBe(address('11111111111111111111111111111111'));
    expect([...(instruction.data ?? [])]).toEqual([2, 0, 0, 0, 128, 150, 152, 0, 0, 0, 0, 0]);
    expect(instruction.accounts).toEqual([
      { address: source.address, role: AccountRole.WRITABLE_SIGNER, signer: source },
      { address: destination, role: AccountRole.WRITABLE },
    ]);
  });
});

describe('settling', () => {
  const round = getRoundDecoder().decode(new Uint8Array(getRoundSize()));
  const now = Date.UTC(2026, 10, 10, 12);

  test('a lottery round is due once its period is over, until its winner is paid', () => {
    const today = periodOf(Daily, now);
    expect(isDue({ ...round, kind: Daily, period: today }, now)).toBe(false);
    expect(isDue({ ...round, kind: Daily, period: today - 1 }, now)).toBe(true);
    expect(isDue({ ...round, kind: Daily, period: today - 1, status: RoundStatus.Drawn }, now)).toBe(true);
    expect(isDue({ ...round, kind: Daily, period: today - 1, status: RoundStatus.Settled }, now)).toBe(false);
  });

  test('a Guess round is due while guesses wait for a check', () => {
    const guess = { ...round, kind: GameKind.Guess, period: 0 };
    expect(isDue({ ...guess, ticketCount: 5, checked: 5 }, now)).toBe(false);
    expect(isDue({ ...guess, ticketCount: 6, checked: 5 }, now)).toBe(true);
    expect(isDue({ ...guess, status: RoundStatus.Closed, ticketCount: 5, checked: 5 }, now)).toBe(true);
  });

  test('a roulette round is due once its minute is over, and prunable an hour later', () => {
    const minute = periodOf(Roulette, now);
    expect(isDue({ ...round, kind: Roulette, period: minute }, now)).toBe(false);
    expect(isDue({ ...round, kind: Roulette, period: minute - 1 }, now)).toBe(true);
    const settled = { ...round, kind: Roulette, status: RoundStatus.Settled };
    // Round `minute - 61` ended exactly an hour ago.
    expect(isPrunable({ ...settled, period: minute - 61 }, now)).toBe(true);
    expect(isPrunable({ ...settled, period: minute - 60 }, now)).toBe(false);
    expect(isPrunable({ ...settled, period: minute - 61, status: RoundStatus.Drawn }, now)).toBe(false);
    expect(isPrunable({ ...settled, kind: Daily, period: periodOf(Daily, now) - 9 }, now)).toBe(false);
  });
});
