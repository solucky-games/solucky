import { gameFromSlug, type GameKind, type GameSlug } from '@solucky/client';

/** The site's headline game: its table is the home (`/`), its page `/info`, its card the site's own. */
export const HOME_GAME: GameSlug = 'roulette';
export const HOME_KIND = gameFromSlug(HOME_GAME) as GameKind;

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
