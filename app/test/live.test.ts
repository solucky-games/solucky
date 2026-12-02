import { describe, expect, it } from 'vitest';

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
    expect(parseClientMessage('{"t":"bet","g":3,"p":-1,"n":[7]}')).toEqual({ t: 'bet', g: 3 });
    expect(parseClientMessage('{"t":"bet","g":3,"p":42,"n":[1.5]}')).toEqual({ t: 'bet', g: 3 });
    const many = Array.from({ length: 21 }, (_, i) => i);
    expect(parseClientMessage(JSON.stringify({ t: 'bet', g: 0, p: 1, n: many }))).toEqual({ t: 'bet', g: 0 });
  });

  it('accepts a Queens nudge for a match address only', () => {
    const m = 'JCupk8SMKzCzApb7LbW3LHryrj7ZN9i1sGo6w2cSQLdF';
    expect(parseClientMessage(JSON.stringify({ t: 'qm', m, f: 1, to: 2 }))).toEqual({ t: 'qm', m });
    expect(parseClientMessage('{"t":"qm","m":"not an address"}')).toBeNull();
    expect(parseClientMessage('{"t":"qm","m":"0OIl"}')).toBeNull();
    expect(parseClientMessage('{"t":"qm"}')).toBeNull();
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
