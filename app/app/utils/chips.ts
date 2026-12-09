import { chipsToUsd } from '@solucky/client';

/**
 * S☉Lucky's chips as the table shows them: 100 chips are a dollar, and each
 * denomination has its own colours (the 3D chips, the roulette's rack and the
 * stacks in the cashier all read them here). `body2` makes the body a
 * gradient (the 50,000 wears the brand's red to gold), `insert` colours the
 * edge's inserts and `ink` the value. The 3D chip also reads its pattern:
 * `spots` inserts round the edge, each a `spot` (a block, three stripes or a
 * diamond), and `foil` stamps its ring and lettering in metal.
 */
export interface ChipLook {
  value: number;
  body: string;
  body2: string | null;
  insert: string;
  ink: string;
  spots: number;
  spot: 'block' | 'stripe' | 'diamond';
  foil: boolean;
}

/** Every denomination, largest first. */
export const DENOMINATIONS: readonly ChipLook[] = [
  // The 50,000 keeps eight blocks: the glyph (`ChipsGlyph`) draws it.
  {
    value: 50_000,
    body: '#d3302b',
    body2: '#f2a93b',
    insert: '#fff6e0',
    ink: '#ffffff',
    spots: 8,
    spot: 'block',
    foil: true,
  },
  {
    value: 10_000,
    body: '#d8a425',
    body2: null,
    insert: '#5c3c07',
    ink: '#3b2500',
    spots: 8,
    spot: 'diamond',
    foil: true,
  },
  {
    value: 1_000,
    body: '#6b3fc2',
    body2: null,
    insert: '#f1e8ff',
    ink: '#ffffff',
    spots: 12,
    spot: 'stripe',
    foil: true,
  },
  {
    value: 500,
    body: '#1e1e25',
    body2: null,
    insert: '#d8ab45',
    ink: '#ecc86c',
    spots: 8,
    spot: 'diamond',
    foil: false,
  },
  {
    value: 100,
    body: '#1d8a5a',
    body2: null,
    insert: '#effff7',
    ink: '#ffffff',
    spots: 8,
    spot: 'stripe',
    foil: false,
  },
  { value: 50, body: '#c52f2b', body2: null, insert: '#fff1ef', ink: '#ffffff', spots: 6, spot: 'block', foil: false },
  { value: 10, body: '#f2efe7', body2: null, insert: '#2c5ed2', ink: '#1c3a89', spots: 4, spot: 'block', foil: false },
];

export const SMALLEST_CHIP = 10;

/**
 * The cashier's themes, each a room, its chests and a set of chips: Chinese
 * (cinnabar lacquer, gold and jade), Vegas (the site's own chips, black
 * lacquer and marquee lights), Pirate (sea-worn wood, iron and doubloon
 * gold) and Bitcoin (brushed steel and orange). Each is a site theme too
 * (utils/themes.ts): while one is in use, the cashier and the chips wear it;
 * under another, the cashier keeps the room last picked (`CHIP_THEME_KEY`).
 */
export const CHIP_THEMES = ['chinese', 'vegas', 'pirate', 'bitcoin'] as const;
export type ChipTheme = (typeof CHIP_THEMES)[number];
export const DEFAULT_CHIP_THEME: ChipTheme = 'chinese';
export const CHIP_THEME_KEY = 'solucky:chips-theme';
export const isChipTheme = (name: string): name is ChipTheme => (CHIP_THEMES as readonly string[]).includes(name);

type Row = [
  value: number,
  body: string,
  insert: string,
  ink: string,
  spots: number,
  spot: ChipLook['spot'],
  foil?: boolean,
  body2?: string,
];
const set = (rows: Row[]): ChipLook[] =>
  rows.map(([value, body, insert, ink, spots, spot, foil = false, body2 = null]) => ({
    value,
    body,
    body2,
    insert,
    ink,
    spots,
    spot,
    foil,
  }));

/** Each theme's chips, largest first like `DENOMINATIONS`, which are Vegas's. */
export const THEME_CHIPS: Record<ChipTheme, readonly ChipLook[]> = {
  // Cinnabar to gold, imperial gold, jade, black lacquer, cinnabar, blue and white porcelain, ivory.
  chinese: set([
    [50_000, '#b3121c', '#ffe9a8', '#fff6d8', 8, 'diamond', true, '#e9b544'],
    [10_000, '#d4a12a', '#8c1414', '#5a0b0b', 8, 'block', true],
    [1_000, '#0f7a5a', '#f3e2b0', '#fff8e6', 12, 'stripe', true],
    [500, '#151012', '#d9a441', '#f0c868', 8, 'diamond'],
    [100, '#c3121f', '#f6d27a', '#fff3d6', 8, 'stripe'],
    [50, '#1f4e9a', '#f4f1e8', '#ffffff', 6, 'block'],
    [10, '#f1e6cc', '#b3121c', '#7a0d12', 4, 'block'],
  ]),
  vegas: DENOMINATIONS,
  // Blood red to gold, doubloon gold, deep sea, tar and brass, sea green, rust, bone.
  pirate: set([
    [50_000, '#6b0f0f', '#f1dfb1', '#fff2d0', 8, 'diamond', true, '#c9952b'],
    [10_000, '#b8862b', '#4a2c0a', '#3a2205', 8, 'block', true],
    [1_000, '#123d52', '#e8d8b0', '#f6ead0', 12, 'stripe', true],
    [500, '#1b1a17', '#b08d57', '#d9b878', 8, 'diamond'],
    [100, '#2f6b4f', '#e8dcc0', '#f4ecd8', 8, 'stripe'],
    [50, '#8e2b1d', '#ead7b5', '#f8ecd6', 6, 'block'],
    [10, '#e6d8b8', '#5b3a1e', '#3d2612', 4, 'block'],
  ]),
  // Black to orange, orange, graphite, black, silver, burnt orange, gunmetal.
  bitcoin: set([
    [50_000, '#141414', '#ffffff', '#ffffff', 8, 'block', true, '#f7931a'],
    [10_000, '#f7931a', '#1a1a1a', '#1a1a1a', 8, 'diamond', true],
    [1_000, '#4d4d4d', '#f7931a', '#ffb54a', 12, 'stripe', true],
    [500, '#111214', '#f7931a', '#f7931a', 8, 'diamond'],
    [100, '#e4e6ea', '#f7931a', '#1a1a1a', 8, 'stripe'],
    [50, '#c2410c', '#fff1e0', '#ffffff', 6, 'block'],
    [10, '#2a2d34', '#c7cbd3', '#e8eaee', 4, 'block'],
  ]),
};

/** A denomination's look: the site's (`DENOMINATIONS`), or a cashier theme's. */
export function lookOf(value: number, theme?: ChipTheme): ChipLook {
  const looks = theme ? THEME_CHIPS[theme] : DENOMINATIONS;
  return looks.find((d) => d.value === value) ?? looks[looks.length - 1]!;
}

/** What each chest holds, by denomination, largest first (`CHESTS` in the client: index = chest id). */
export const CHEST_MIX: readonly (readonly (readonly [value: number, count: number])[])[] = [
  [[10, 1]],
  [
    [50, 1],
    [10, 5],
  ],
  [
    [500, 1],
    [100, 3],
    [50, 2],
    [10, 10],
  ],
  [
    [1_000, 5],
    [500, 5],
    [100, 10],
    [50, 10],
    [10, 100],
  ],
  [
    [50_000, 1],
    [10_000, 3],
    [1_000, 10],
    [500, 10],
    [100, 30],
    [50, 20],
    [10, 100],
  ],
  [
    [50_000, 15],
    [10_000, 20],
    [1_000, 30],
    [500, 20],
    [100, 80],
    [50, 20],
    [10, 100],
  ],
  [
    [50_000, 180],
    [10_000, 80],
    [1_000, 150],
    [500, 60],
    [100, 150],
    [50, 60],
    [10, 200],
  ],
  [
    [10_000, 3],
    [1_000, 14],
    [500, 8],
    [100, 10],
    [50, 10],
    [10, 50],
  ],
  [
    [50_000, 6],
    [10_000, 15],
    [1_000, 33],
    [500, 20],
    [100, 50],
    [50, 20],
    [10, 100],
  ],
];

/** A balance as the fewest chips that make it, largest first; a rest under the smallest chip is left out. */
export function toChips(balance: bigint): [value: number, count: number][] {
  let rest = balance;
  const stacks: [number, number][] = [];
  for (const { value } of DENOMINATIONS) {
    const count = rest / BigInt(value);
    if (count > 0n) stacks.push([value, Number(count)]);
    rest -= count * BigInt(value);
  }
  return stacks;
}

/** `50000` → `50K`, `1250000` → `1.25M`: a value as a chip's face or a tight label prints it. */
export function chipFace(value: number | bigint): string {
  const n = Number(value);
  const [unit, size] = n >= 1e6 ? ['M', 1e6] : n >= 1e3 ? ['K', 1e3] : ['', 1];
  const short = n / size;
  const text = short >= 100 || unit === '' ? String(Math.floor(short)) : short.toFixed(2).replace(/\.?0+$/, '');
  return `${text}${unit}`;
}

/** Chips as dollars, in the page's language: 100 chips are $1. */
export function formatChipsUsd(chips: bigint | number, locale = 'en-US'): string {
  const usd = chipsToUsd(chips);
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: usd >= 100 || Number.isInteger(usd) ? 0 : 2,
  }).format(usd);
}

/**
 * One 3D picture of chips in the cashier (`ChipsScene`): drawn into the
 * element whose `data-chip-view` is `key`, as loose stacks (the balance) or
 * in an open chest (the store; `premium` dresses the rare one).
 */
export interface ChipView {
  key: string;
  /** Denominations and how many of each, largest first. */
  stacks: readonly (readonly [value: number, count: number])[];
  chest: boolean;
  premium?: boolean;
}
