import { SOLANA_ERROR__INSTRUCTION_ERROR__CUSTOM, SolanaError } from '@solana/kit';
import { Piece, pieceOf } from '@solucky/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { COUNTRY_CODES, countryName, countryOptions } from '../app/utils/countries';
import { friendlyError, isUserRejection } from '../app/utils/errors';
import {
  formatDate,
  formatNumber,
  formatPercent,
  formatSol,
  formatUnit,
  formatUsd,
  formatUtcTime,
  percentParts,
  roundPath,
  roundTitle,
  shortAddress,
} from '../app/utils/format';
import { FAUCET_SOL, faucetUrl, networkHref } from '../app/utils/network';
import { HOME_GAME, infoPath, playPath, shareImagePath } from '../app/utils/play';
import { boardMove } from '../app/utils/queens';
import { shareOrCopy } from '../app/utils/share';
import { matchLocale } from '../i18n/languages';

function programError(code: number) {
  const inner = new SolanaError(SOLANA_ERROR__INSTRUCTION_ERROR__CUSTOM, { code, index: 1 });
  return new Error('Transaction simulation failed', { cause: inner });
}

describe('format', () => {
  it('groups digits with spaces', () => {
    expect(formatNumber(777777777)).toBe('777\u00a0777\u00a0777');
    expect(formatNumber(0)).toBe('0');
  });

  it('shows lamports as SOL', () => {
    expect(formatSol(1_500_000_000n)).toBe('1.5');
    expect(formatSol(123_456_789n, 2)).toBe('0.12');
    expect(formatSol(1_234_000_000_000n)).toBe('1\u00a0234');
  });

  it('converts to dollars once the price is known', () => {
    expect(formatUsd(2_000_000_000n, null)).toBe('—');
    expect(formatUsd(2_000_000_000n, 105.5)).toBe('$211');
  });

  it('shortens addresses and formats times', () => {
    expect(shortAddress('8uiVKnUeC7L4KG93MWvfhRoJkprdAUZ3eg3nzzKfowq2')).toBe('8uiV…owq2');
    expect(shortAddress('abc')).toBe('abc');
    expect(formatUtcTime(86_400 + 3_661)).toBe('01:01:01');
  });

  it('formats odds', () => {
    expect(formatPercent(null)).toBe('—');
    expect(formatPercent(0.225)).toBe('22.5%');
    expect(formatPercent(1)).toBe('100.0%');
    expect(formatPercent(0)).toBe('0.0%');
    expect(formatPercent(0.0005)).toBe('0.050%');
  });

  it('gives a tiny chance the decimals it needs to show its first two digits', () => {
    // One number in 21 million: never 0.000%.
    expect(formatPercent(1 / 21_000_000)).toBe('0.0000048%');
    expect(percentParts(1 / 21_000_000)).toEqual({ head: '0.000', tail: '0048', rest: '%' });
    expect(percentParts(0.225)).toEqual({ head: '22.5', tail: '', rest: '%' });
    expect(percentParts(null)).toEqual({ head: '—', tail: '', rest: '' });
    // The percent sign stays where the language puts it.
    expect(percentParts(1 / 21_000_000, 'fr')).toEqual({ head: '0,000', tail: '0048', rest: ' %' });
    expect(percentParts(1 / 21_000_000, 'tr')).toEqual({ head: '%0,000', tail: '0048', rest: '' });
  });

  it("writes dollars, odds, units and dates the way the page's language does", () => {
    expect(formatUsd(2_000_000_000n, 105.5, 'de')).toBe('211\u00a0$');
    expect(formatPercent(0.225, 'fr')).toBe('22,5\u00a0%');
    expect(formatUnit(3, 'minute', 'en-US', 'long')).toBe('3 minutes');
    expect(formatDate('2026-10-21')).toBe('October 21, 2026');
    expect(formatDate('2026-10-21', 'th-u-ca-gregory')).toContain('2026');
  });

  it('keeps lottery numbers and SOL in one style for every language', () => {
    expect(formatNumber(1_000_000_000)).toBe('1\u00a0000\u00a0000\u00a0000');
    expect(formatSol(1_500_000_000n)).toBe('1.5');
  });
});

describe('rounds', () => {
  it("names each game's rounds", () => {
    expect(roundTitle(0, 20_382)).toBe('2025-10-21');
    expect(roundTitle(1, 20_382 * 24 + 14)).toBe('2025-10-21 14:00 UTC');
    expect(roundTitle(2, 3)).toBe('#3');
    expect(roundPath(0, 20_382)).toBe('/rounds/daily/2025-10-21');
    expect(roundPath(1, 20_382 * 24 + 14)).toBe('/rounds/hourly/2025-10-21T14');
    expect(roundPath(2, 3)).toBe('/rounds/guess/3');
    expect(roundTitle(3, (20_382 * 24 + 14) * 60 + 5)).toBe('2025-10-21 14:05 UTC');
    expect(roundPath(3, (20_382 * 24 + 14) * 60 + 5)).toBe('/rounds/roulette/2025-10-21T14:05');
  });
});

describe('the home game', () => {
  it('puts the roulette at the root, and the other games under their names', () => {
    expect(HOME_GAME).toBe('roulette');
    expect(playPath('roulette')).toBe('/');
    expect(playPath('daily')).toBe('/daily');
    expect(infoPath('roulette')).toBe('/info');
    expect(infoPath('daily')).toBe('/info/daily');
    expect(shareImagePath('roulette')).toBe('/og.png');
    expect(shareImagePath('daily')).toBe('/og-daily.png');
  });
});

describe('languages', () => {
  it("matches browser language tags to the site's languages", () => {
    expect(matchLocale('fr-CA')).toBe('fr');
    expect(matchLocale('pt-BR')).toBe('pt');
    expect(matchLocale('zh-Hant-HK')).toBe('zh-tw');
    expect(matchLocale('zh')).toBe('zh-cn');
    expect(matchLocale('iw')).toBe('he');
    expect(matchLocale('sw')).toBeUndefined();
  });
});

describe('countries', () => {
  it('lists every ISO code once', () => {
    expect(COUNTRY_CODES).toHaveLength(249);
    expect(new Set(COUNTRY_CODES).size).toBe(COUNTRY_CODES.length);
    expect(COUNTRY_CODES.every((code) => /^[A-Z]{2}$/.test(code))).toBe(true);
  });

  it("names and sorts countries in the page's language", () => {
    expect(countryName('ES', 'es')).toBe('España');
    expect(countryName(null, 'fr', 'Privé')).toBe('Privé');
    const options = countryOptions('de', 'Privat');
    expect(options[0]).toMatchObject({ value: null, label: 'Privat' });
    expect(options.find((o) => o.value === 'DE')?.label).toBe('Deutschland');
  });

  it('names countries and keeps "private" first', () => {
    expect(countryName('ES')).toBe('Spain');
    expect(countryName(null)).toBe('Private');
    const options = countryOptions();
    expect(options[0]).toMatchObject({ value: null, label: 'Private' });
    expect(options.find((o) => o.value === 'JP')?.flag).toBe('🇯🇵');
  });
});

describe('errors', () => {
  it('explains program errors', () => {
    expect(friendlyError(programError(6005))).toBe('Tickets can only be bought for the round on sale.');
    expect(friendlyError(programError(6004))).toBe('New rounds are paused.');
  });

  it('explains a taken number', () => {
    expect(friendlyError(programError(0))).toMatch(/already holds this number/);
  });

  it("explains errors in the page's language", () => {
    const t = (key: string) => `[${key}]`;
    expect(friendlyError(programError(6004), t)).toBe('[errors.program.paused]');
    expect(friendlyError(programError(0), t)).toBe('[errors.taken]');
    expect(friendlyError(Object.assign(new Error('User rejected'), { code: 4001 }), t)).toBe('[errors.rejected]');
    expect(friendlyError(new Error('RPC is down'), t)).toBe('RPC is down');
  });

  it('recognises a cancelled wallet prompt', () => {
    const rejected = Object.assign(new Error('User rejected the request.'), { code: 4001 });
    expect(isUserRejection(rejected)).toBe(true);
    expect(friendlyError(rejected)).toBe('You cancelled the request in your wallet.');
    expect(isUserRejection(programError(6000))).toBe(false);
  });
});

describe('network', () => {
  const owner = 'CKnNUtHfhuzMejTj1DVy3vEBWB4Cmyh79L5Zrxj2baka';

  it('fills in the faucet with the wallet, ◎5 and the cluster', () => {
    const url = new URL(faucetUrl('devnet', owner)!);
    expect(url.origin).toBe('https://faucet.solana.com');
    expect(url.searchParams.get('walletAddress')).toBe(owner);
    expect(url.searchParams.get('amount')).toBe(String(FAUCET_SOL));
    expect(url.searchParams.get('cluster')).toBe('devnet');
    expect(new URL(faucetUrl('testnet', owner)!).searchParams.get('cluster')).toBe('testnet');
  });

  it('leaves the address out without a wallet', () => {
    expect(new URL(faucetUrl('devnet')!).searchParams.has('walletAddress')).toBe(false);
  });

  it('has no faucet on mainnet or localnet', () => {
    expect(faucetUrl('mainnet', owner)).toBeNull();
    expect(faucetUrl('localnet', owner)).toBeNull();
  });

  it('keeps the page when switching deployments', () => {
    expect(networkHref('https://solucky.me/', '/es/play/hourly?x=1')).toBe('https://solucky.me/es/play/hourly?x=1');
    expect(networkHref('https://solucky.me', '/')).toBe('https://solucky.me/');
    expect(networkHref('', '/play')).toBeNull();
    expect(networkHref(undefined, '/play')).toBeNull();
  });
});

describe('the 3D Queens board', () => {
  const K = pieceOf(Piece.King, 0);
  const q = pieceOf(Piece.Queen, 1);
  const P = pieceOf(Piece.Pawn, 0);
  const board = (pieces: Record<number, number>) => Uint8Array.from({ length: 64 }, (_, s) => pieces[s] ?? 0);

  it('slides the piece that moved, from where it really stood', () => {
    expect(boardMove(board({ 4: K, 60: q }), board({ 12: K, 60: q }))).toEqual({ from: 4, to: 12, taken: 0 });
    // Taking the piece that has just moved: the slide starts on the taker's square, not the last move's.
    expect(boardMove(board({ 4: K, 12: q }), board({ 12: K }))).toEqual({ from: 4, to: 12, taken: q });
    expect(boardMove(board({ 52: P }), board({ 60: pieceOf(Piece.Queen, 0) }))).toEqual({ from: 52, to: 60, taken: 0 });
  });

  it('does not slide anything between boards one move cannot join', () => {
    expect(boardMove(board({ 4: K }), board({ 4: K }))).toBeNull();
    expect(boardMove(board({ 4: K, 60: q }), board({ 12: K, 52: q }))).toBeNull();
    expect(boardMove(board({ 4: K, 60: q }), board({ 4: q, 60: K }))).toBeNull();
    expect(boardMove(board({ 4: K }), board({ 12: q }))).toBeNull();
  });
});

describe('the share button', () => {
  afterEach(() => vi.unstubAllGlobals());
  const link = { title: 'S☉Lucky', url: 'https://solucky.me/ana' };
  const device = (share?: () => Promise<void>, copy = () => Promise.resolve()) => {
    const writeText = vi.fn(copy);
    vi.stubGlobal('navigator', { share, clipboard: { writeText } });
    return writeText;
  };

  it('uses the share sheet, and stays quiet when the player closes it', async () => {
    device(() => Promise.resolve());
    expect(await shareOrCopy(link)).toBe('shared');
    const copy = device(() => Promise.reject(new DOMException('closed', 'AbortError')));
    expect(await shareOrCopy(link)).toBeNull();
    expect(copy).not.toHaveBeenCalled();
  });

  it('copies the link without a share sheet, or when it fails', async () => {
    const copy = device();
    expect(await shareOrCopy(link)).toBe('copied');
    expect(copy).toHaveBeenCalledWith(link.url);
    device(() => Promise.reject(new DOMException('no', 'NotAllowedError')));
    expect(await shareOrCopy(link)).toBe('copied');
    device(undefined, () => Promise.reject(new Error('denied')));
    expect(await shareOrCopy(link)).toBeNull();
  });
});
