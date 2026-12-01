/** A game's table: the daily lottery's is the site's home (`/`), the others are at `/<slug>`. */
export function playPath(slug: string): string {
  return slug === 'daily' ? '/' : `/${slug}`;
}

/** A game's own page, how it plays and its rules: the daily lottery's at `/info`, the others at `/info/<slug>`. */
export function infoPath(slug: string): string {
  return slug === 'daily' ? '/info' : `/info/${slug}`;
}

/**
 * The card a shared link to a game's pages shows (`bun run og`): the daily
 * lottery's is the site's own, `/og.png`; the others' are `/og-<slug>.png`.
 */
export function shareImagePath(slug: string): string {
  return slug === 'daily' ? '/og.png' : `/og-${slug}.png`;
}
