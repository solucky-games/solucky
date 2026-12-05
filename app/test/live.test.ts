import { readFileSync } from 'node:fs';

import {
  address,
  fixEncoderSize,
  getAddressEncoder,
  getArrayEncoder,
  getBase64Decoder,
  getBytesEncoder,
  getStructEncoder,
  getU32Encoder,
  getU64Encoder,
} from '@solana/kit';
import { getStakeEncoder } from '@solucky/client';
import { describe, expect, it } from 'vitest';

import { betPlacedIn, stakedNumbers } from '../server/utils/bets';

import { allow, MAX_MESSAGE_LENGTH, parseClientMessage, validCountry } from '../server/utils/live';

describe('live table protocol', () => {
  it('accepts hellos and keypad updates', () => {
    expect(parseClientMessage('{"t":"hi","cc":"es","fresh":true}')).toEqual({ t: 'hi', cc: 'ES', fresh: true });
    expect(parseClientMessage('{"t":"hi"}')).toEqual({ t: 'hi', cc: null, fresh: false });
    expect(parseClientMessage('{"t":"pick","on":true}')).toEqual({ t: 'pick', on: true });
  });

  it('accepts a bet nudge for a game, without any number', () => {
    expect(parseClientMessage('{"t":"bet","g":3}')).toEqual({ t: 'bet', g: 3 });
    expect(parseClientMessage('{"t":"bet","g":3,"number":7}')).toEqual({ t: 'bet', g: 3 });
    expect(parseClientMessage('{"t":"bet","g":4}')).toBeNull();
    expect(parseClientMessage('{"t":"bet","g":-1}')).toBeNull();
    expect(parseClientMessage('{"t":"bet","g":"3"}')).toBeNull();
    expect(parseClientMessage('{"t":"bet"}')).toBeNull();
  });

  it('drops anything malformed, oversized or unknown', () => {
    expect(parseClientMessage('not json')).toBeNull();
    expect(parseClientMessage('null')).toBeNull();
    expect(parseClientMessage('{"t":"pick","on":"yes"}')).toBeNull();
    expect(parseClientMessage('{"t":"buy","number":7}')).toBeNull();
    expect(parseClientMessage(`{"t":"hi","cc":"${'x'.repeat(MAX_MESSAGE_LENGTH)}"}`)).toBeNull();
  });

  it('keeps only real country codes', () => {
    expect(validCountry('fr')).toBe('FR');
    expect(validCountry('XX')).toBeNull();
    expect(validCountry('T1')).toBeNull();
    expect(validCountry('FRA')).toBeNull();
    expect(validCountry(42)).toBeNull();
    // A fake flag in a hello is ignored, not passed on.
    expect(parseClientMessage('{"t":"hi","cc":"<script>"}')).toEqual({ t: 'hi', cc: null, fresh: false });
  });

  it('passes a sign-in proof on, only when it has the right shape', () => {
    const proof = { address: '11111111111111111111111111111111', expires: 1_900_000_000, signature: 'c2ln' };
    expect(parseClientMessage(JSON.stringify({ t: 'hi', fresh: true, proof }))).toEqual({
      t: 'hi',
      cc: null,
      fresh: true,
      proof,
    });
    const notAnAddress = { ...proof, address: 'nope' };
    expect(parseClientMessage(JSON.stringify({ t: 'hi', proof: notAnAddress }))).toEqual({
      t: 'hi',
      cc: null,
      fresh: false,
    });
  });

  it('keeps the round and numbers of a bet only when they make sense', () => {
    expect(parseClientMessage('{"t":"bet","g":3,"p":42,"n":[7,9]}')).toEqual({ t: 'bet', g: 3, p: 42, n: [7, 9] });
    // Still a nudge, without numbers the server could read.
    expect(parseClientMessage('{"t":"bet","g":3,"p":42,"n":[7,7]}')).toEqual({ t: 'bet', g: 3 });
    expect(parseClientMessage('{"t":"bet","g":3,"p":42,"n":[]}')).toEqual({ t: 'bet', g: 3 });
    // The roulette names its transaction instead.
    const signature = '5'.repeat(88);
    expect(parseClientMessage(`{"t":"bet","g":3,"p":42,"n":[],"s":"${signature}"}`)).toEqual({
      t: 'bet',
      g: 3,
      s: signature,
    });
    expect(parseClientMessage('{"t":"bet","g":3,"s":"not a signature"}')).toEqual({ t: 'bet', g: 3 });
    expect(parseClientMessage('{"t":"bet","g":3,"p":-1,"n":[7]}')).toEqual({ t: 'bet', g: 3 });
    expect(parseClientMessage('{"t":"bet","g":3,"p":42,"n":[1.5]}')).toEqual({ t: 'bet', g: 3 });
    const many = Array.from({ length: 21 }, (_, i) => i);
    expect(parseClientMessage(JSON.stringify({ t: 'bet', g: 0, p: 1, n: many }))).toEqual({ t: 'bet', g: 0 });
  });

  it('takes a line of the site chat only with a sign-in proof, as one line of plain text', () => {
    const proof = { address: '11111111111111111111111111111111', expires: 1_900_000_000, signature: 'c2ln' };
    expect(parseClientMessage(JSON.stringify({ t: 'chat', s: '  gg\n\u0007 all ', proof }))).toEqual({
      t: 'chat',
      s: 'gg all',
      proof,
    });
    expect(parseClientMessage(JSON.stringify({ t: 'chat', s: 'gg' }))).toBeNull();
    expect(parseClientMessage(JSON.stringify({ t: 'chat', s: ' \n ', proof }))).toBeNull();
    expect(parseClientMessage(JSON.stringify({ t: 'chat', s: 'x'.repeat(500), proof }))).toBeNull();
  });

  it('accepts a Queens nudge for a match address only', () => {
    const m = 'JCupk8SMKzCzApb7LbW3LHryrj7ZN9i1sGo6w2cSQLdF';
    expect(parseClientMessage(JSON.stringify({ t: 'qm', m, f: 1, to: 2 }))).toEqual({ t: 'qm', m });
    expect(parseClientMessage('{"t":"qm","m":"not an address"}')).toBeNull();
    expect(parseClientMessage('{"t":"qm","m":"0OIl"}')).toBeNull();
    expect(parseClientMessage('{"t":"qm"}')).toBeNull();
  });

  it('lets a page open a Queens match, as the wallet a proof shows, and close it', () => {
    const m = 'JCupk8SMKzCzApb7LbW3LHryrj7ZN9i1sGo6w2cSQLdF';
    const proof = { address: '11111111111111111111111111111111', expires: 1_900_000_000, signature: 'c2ln' };
    expect(parseClientMessage(JSON.stringify({ t: 'qm', a: 'watch', m, proof }))).toEqual({
      t: 'qm',
      a: 'watch',
      m,
      proof,
    });
    expect(parseClientMessage(JSON.stringify({ t: 'qm', a: 'watch', m }))).toEqual({ t: 'qm', a: 'watch', m });
    expect(parseClientMessage(JSON.stringify({ t: 'qm', a: 'watch', m: 'nope' }))).toBeNull();
    expect(parseClientMessage('{"t":"qm","a":"unwatch"}')).toEqual({ t: 'qm', a: 'unwatch' });
  });

  it('rate-limits each connection', () => {
    const bucket = { tokens: 6, at: 0 };
    const sent = Array.from({ length: 10 }, () => allow(bucket, 0));
    expect(sent.filter(Boolean)).toHaveLength(6);
    // Refills at half a message per second.
    expect(allow(bucket, 1_000)).toBe(false);
    expect(allow(bucket, 2_000)).toBe(true);
  });
});

describe('roulette bet toasts', () => {
  const program = 'JCupk8SMKzCzApb7LbW3LHryrj7ZN9i1sGo6w2cSQLdF';
  const other = '11111111111111111111111111111111';
  const owner = 'AyGeCmeESmbtTh6WaqnEtznJY1wYy26YJ23U6DVYMig5';
  // The event's discriminator as the IDL has it: the server's copy must match.
  const idl = JSON.parse(readFileSync(new URL('../../idl/solucky.json', import.meta.url), 'utf8'));
  const betPlaced: number[] = idl.events.find((e: { name: string }) => e.name === 'BetPlaced').discriminator;
  const data = (discriminator: number[]) => {
    const body = getStructEncoder([
      ['period', getU32Encoder()],
      ['owner', getAddressEncoder()],
      ['country', fixEncoderSize(getBytesEncoder(), 2)],
      ['bets', getArrayEncoder(getStakeEncoder())],
      ['staked', getU64Encoder()],
      ['pot', getU64Encoder()],
    ]).encode({
      period: 29_000_000,
      owner: address(owner),
      country: Uint8Array.of(69, 83),
      bets: [{ mask: (1n << 7n) | (1n << 42n), stake: 5n }],
      staked: 10n,
      pot: 30n,
    });
    return `Program data: ${getBase64Decoder().decode(Uint8Array.from([...discriminator, ...body]))}`;
  };
  const run = (id: string, depth: number, ...lines: string[]) => [
    `Program ${id} invoke [${depth}]`,
    ...lines,
    `Program ${id} success`,
  ];

  it('reads the BetPlaced event the program itself logged', () => {
    const bet = betPlacedIn(run(program, 1, 'Program log: Instruction: PlaceBets', data(betPlaced)), program);
    expect(bet?.owner).toBe(owner);
    expect(bet?.pot).toBe(30n);
    expect(stakedNumbers(bet!.bets)).toEqual([7, 42]);
  });

  it('takes no event logged by another program, nor another event', () => {
    expect(betPlacedIn(run(other, 1, data(betPlaced)), program)).toBeNull();
    // A program the bet's transaction calls from ours logs in its own name.
    expect(betPlacedIn(run(program, 1, ...run(other, 2, data(betPlaced))), program)).toBeNull();
    expect(betPlacedIn(run(program, 1, data([1, 2, 3, 4, 5, 6, 7, 8])), program)).toBeNull();
    expect(betPlacedIn(run(program, 1, 'Program data: not base64!'), program)).toBeNull();
  });
});
