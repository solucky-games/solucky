import { BACCARAT, BLACKJACK, gameFromSlug, GAME_SLUGS, GameKind, type GameSlug, POKER, QUEENS } from '@solucky/client';

/** The site's headline game: its table is the home (`/`), its page `/info`, its card the site's own. */
export const HOME_GAME: GameSlug = 'roulette';
export const HOME_KIND = gameFromSlug(HOME_GAME) as GameKind;

/** The number games the header groups under its Lottery tab, in the order of their subtabs. */
export const LOTTERY_KINDS: readonly GameKind[] = [GameKind.Daily, GameKind.Hourly, GameKind.Guess];

/** The table games in the header, after the roulette: each has its room at `/<slug>`. */
export const TABLE_GAMES = ['poker', 'blackjack', 'baccarat', 'queens'] as const;
export type TableGame = (typeof TABLE_GAMES)[number];

/** Each table game's mark: its header tab, its own page. */
export const TABLE_ICONS: Record<TableGame, string> = {
  poker: 'i-lucide-spade',
  blackjack: 'i-lucide-club',
  baccarat: 'i-lucide-diamond',
  queens: 'i-lucide-crown',
};

/** Every game in the header's order, by its kind: the leaderboard's games. */
export const ALL_GAMES: readonly { kind: number; slug: GameSlug | TableGame }[] = [
  { kind: GameKind.Roulette, slug: 'roulette' },
  { kind: POKER, slug: 'poker' },
  { kind: BLACKJACK, slug: 'blackjack' },
  { kind: BACCARAT, slug: 'baccarat' },
  { kind: QUEENS, slug: 'queens' },
  ...LOTTERY_KINDS.map((kind) => ({ kind, slug: GAME_SLUGS[kind] })),
];

/** A game's table: the home game's is the site's home (`/`), the others are at `/<slug>`. */
export function playPath(slug: string): string {
  return slug === HOME_GAME ? '/' : `/${slug}`;
}

/** A game's own page, how it plays and its rules: the home game's at `/info`, the others at `/info/<slug>`. */
export function infoPath(slug: string): string {
  return slug === HOME_GAME ? '/info' : `/info/${slug}`;
}

/**
 * The card a shared link to a game's pages shows (`bun run og`): the home
 * game's is the site's own, `/og.png`; the others' are `/og-<slug>.png`.
 */
export function shareImagePath(slug: string): string {
  return slug === HOME_GAME ? '/og.png' : `/og-${slug}.png`;
}
