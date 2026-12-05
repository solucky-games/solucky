import { createStorage } from 'unstorage';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { isReservedName } from '../app/utils/profile';
import {
  chatLine,
  parseReport,
  removeSiteLines,
  saySite,
  setBanned,
  SITE_CHAT_KEPT,
  siteChat,
  spend,
} from '../server/utils/chat';

const address = (n: number) => `${String(n).padStart(4, 'C')}${'1'.repeat(40)}`;

beforeEach(() => {
  const storage = createStorage();
  vi.stubGlobal('useStorage', () => storage);
});

describe('moderation', () => {
  it('lets a wallet say five lines at once, then one every four seconds', () => {
    const a = address(1);
    const now = 1_000_000;
    for (let i = 0; i < 5; i++) expect(spend(a, now)).toBe(true);
    expect(spend(a, now)).toBe(false);
    expect(spend(a, now + 3_000)).toBe(false);
    expect(spend(a, now + 4_000)).toBe(true);
    expect(spend(address(2), now)).toBe(true);
  });

  it('keeps a banned wallet quiet until the ban is lifted', async () => {
    const a = address(3);
    expect(await chatLine(a, 'v', 'hi')).toMatchObject({ c: 'v', m: 'hi', who: { a, name: null } });
    await setBanned(a, true);
    expect(await chatLine(a, 'v', 'hi')).toBeNull();
    await setBanned(a, false);
    expect(await chatLine(a, 'p', 'back')).toMatchObject({ c: 'p', m: 'back' });
  });

  it('keeps names that pass for the staff, and the site’s pages, for nobody', () => {
    for (const name of ['admin', 'SoLucky_Help', 'nexow_team', 'Support24', 'the_official', 'leaderboard', '_x'])
      expect(isReservedName(name)).toBe(true);
    for (const name of ['alex', 'lucky_ana', 'moderate']) expect(isReservedName(name)).toBe(false);
  });
});

describe('the site chat', () => {
  it('keeps the last lines of players with a profile, and loses a banned wallet’s', async () => {
    const [named, other, nameless] = [address(4), address(5), address(6)];
    for (const [a, name] of [
      [named, 'ana'],
      [other, 'bo_b'],
    ] as const)
      await useStorage('profiles').setItem(`a:${a}`, { name, cc: null, av: { s: 1 }, adultAt: 1 });
    await saySite(nameless, 'no profile');
    expect(await siteChat()).toEqual([]);

    for (let i = 0; i < SITE_CHAT_KEPT + 3; i++) {
      vi.spyOn(Date, 'now').mockReturnValue(2_000_000 + i * 10_000);
      await saySite(i % 2 ? other : named, `line ${i}`);
    }
    const lines = await siteChat();
    expect(lines).toHaveLength(SITE_CHAT_KEPT);
    expect(lines.at(-1)).toMatchObject({ m: `line ${SITE_CHAT_KEPT + 2}`, who: { name: 'ana' } });

    expect(await removeSiteLines((line) => line.at === lines.at(-1)!.at)).toBe(1);
    await setBanned(named, true);
    expect((await siteChat()).every((line) => line.who.a === other)).toBe(true);
    vi.restoreAllMocks();
  });
});

describe('reports', () => {
  const proof = { address: '11111111111111111111111111111111', expires: 1_900_000_000, signature: 'c2ln' };
  const a = 'JCupk8SMKzCzApb7LbW3LHryrj7ZN9i1sGo6w2cSQLdF';

  it('takes a signed-in player’s report of someone else’s line', () => {
    expect(parseReport({ proof, a, m: 'rude', at: 5 })).toEqual({ proof, a, m: 'rude', at: 5 });
    expect(parseReport({ a, m: 'rude', at: 5 })).toBeNull();
    expect(parseReport({ proof, a: proof.address, m: 'me', at: 5 })).toBeNull();
    expect(parseReport({ proof, a: 'nope', m: 'rude', at: 5 })).toBeNull();
    expect(parseReport({ proof, a, m: '', at: 5 })).toBeNull();
    expect(parseReport({ proof, a, m: 'x'.repeat(500), at: 5 })).toBeNull();
    expect(parseReport({ proof, a, m: 'rude', at: -1 })).toBeNull();
    expect(parseReport(null)).toBeNull();
  });
});
