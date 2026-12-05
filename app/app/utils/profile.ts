/**
 * Player profiles: a unique username, a flag (🏴‍☠️ Pirate, `null`, by
 * default) and a picture, either generated from a seed or uploaded. Shared by
 * the browser and the server (server/utils/profile.ts), which keeps them.
 */
import { GAME_SLUGS } from '@solucky/client';

import { shortAddress } from './format';

/** A player's picture: a generated one's seed, or an uploaded image's version. */
export type Avatar = { s: number } | { v: string };

/** How a player shows up in the live toasts: their profile, or only their address and flag. */
export interface Who {
  /** Wallet address. */
  a: string;
  /** Username, or null without a profile. */
  name: string | null;
  cc: string | null;
  av: Avatar | null;
}

/** A player as the pages write them: `@name`, or the short address without a profile. */
export function nameOf(name: string | null | undefined, address: string, size = 4): string {
  return name ? `@${name}` : shortAddress(address, size);
}

/** 3 to 15 letters, digits or underscores; unique whatever the case. */
export const NAME_PATTERN = /^[A-Za-z0-9_]{3,15}$/;

/**
 * Names no player can claim: a player's page is `/<name>`, so these would
 * hide the site's own pages (and `_` starts the framework's paths).
 */
const RESERVED_NAMES = new Set<string>([
  ...GAME_SLUGS,
  ...['poker', 'blackjack', 'baccarat', 'queens', 'lottery', 'info', 'legal', 'rounds', 'play', 'api', 'leaderboard'],
]);
/** Nor any name that passes for the site's staff. */
const STAFF = /admin|support|official|moderator|helpdesk|solucky|nexow/;

export function isReservedName(name: string): boolean {
  const key = name.toLowerCase();
  return key.startsWith('_') || RESERVED_NAMES.has(key) || STAFF.test(key);
}

/** How long one signature keeps a device signed in. */
export const SESSION_DAYS = 30;

/** The side of an uploaded picture, in pixels, and the most it may weigh once shrunk. */
export const IMAGE_SIZE = 64;
export const MAX_IMAGE_BYTES = 16 * 1024;

/**
 * What the wallet signs to sign in: the site, the address, the 18+
 * confirmation and the expiry, so a signature only works here, for that
 * long. Not translated: the server rebuilds the exact text to check it.
 */
export function signInMessage(host: string, address: string, expires: number): string {
  return [
    `S☉Lucky · ${host}`,
    `Sign in as ${address}`,
    'I confirm I am 18 or older.',
    `Valid until ${new Date(expires * 1000).toISOString()}`,
  ].join('\n');
}

/** A 32-bit seed from any text (FNV-1a), so a player without a picture still gets their own. */
export function seedOf(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return hash >>> 0;
}

/** A small seeded random generator (mulberry32). */
function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SKINS = ['#ffdbac', '#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#9bd18b', '#a7c7e7'];
const INK = '#16181d';

/** A 10×10 pixel character, the same for the same seed, as an SVG data URL. */
export function pixelAvatar(seed: number): string {
  const next = random(seed);
  const pick = <T>(list: readonly T[]) => list[Math.floor(next() * list.length)]!;
  const hue = () => Math.floor(next() * 360);
  const cells: string[] = [];
  const dot = (x: number, y: number, fill: string) =>
    cells.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`);

  const background = `hsl(${hue()} 40% 28%)`;
  const skin = pick(SKINS);
  const hair = `hsl(${hue()} 75% 50%)`;
  for (let y = 3; y < 10; y++) for (let x = 2; x < 8; x++) dot(x, y, skin);
  // Hair or a hat, mirrored: thick on top, thinner at the brow.
  for (let y = 0; y < 4; y++) {
    for (let x = 1; x < 5; x++) {
      if (next() < (y === 0 ? 0.35 : y === 3 ? 0.25 : 0.7)) {
        dot(x, y, hair);
        dot(9 - x, y, hair);
      }
    }
  }
  // Eyes, or shades.
  if (next() < 0.3) for (let x = 2; x < 8; x++) dot(x, 5, INK);
  else {
    dot(3, 5, INK);
    dot(6, 5, INK);
  }
  dot(4, 8, '#7a2e2e');
  dot(5, 8, '#7a2e2e');
  // An earring or a pipe, sometimes.
  if (next() < 0.25) dot(1, 6, '#f5c542');
  if (next() < 0.2) dot(7, 8, '#d9d9d9');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" shape-rendering="crispEdges"><rect width="10" height="10" fill="${background}"/>${cells.join('')}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** The picture to show for a player: their upload, their generated one, or one from their address. */
export function avatarSrc(who: Pick<Who, 'a' | 'av'>): string {
  if (who.av && 'v' in who.av) return `/api/pfp/${who.a}?v=${who.av.v}`;
  return pixelAvatar(who.av?.s ?? seedOf(who.a));
}
