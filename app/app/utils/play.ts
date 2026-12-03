import { gameFromSlug, GameKind, type GameSlug } from '@solucky/client';

/** The site's headline game: its table is the home (`/`), its page `/info`, its card the site's own. */
export const HOME_GAME: GameSlug = 'roulette';
export const HOME_KIND = gameFromSlug(HOME_GAME) as GameKind;

/** The number games the header groups under its Lottery tab, in the order of their subtabs. */
export const LOTTERY_KINDS: readonly GameKind[] = [GameKind.Daily, GameKind.Hourly, GameKind.Guess];

/** The card games in the header, after the roulette: each has a page at `/<slug>`. */
export const SOON_GAMES = ['poker', 'blackjack', 'baccarat', 'queens'] as const;
export type SoonGame = (typeof SOON_GAMES)[number];
/** Those of them already open to play: their tabs drop the "Soon" mark. */
export const OPEN_GAMES: ReadonlySet<SoonGame> = new Set(['poker', 'blackjack', 'baccarat', 'queens']);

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
