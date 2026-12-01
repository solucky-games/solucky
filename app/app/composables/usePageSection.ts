/**
 * Where the page stands, for the header's game tabs and links: at a game's
 * table or one of its rounds (`play`: `/`, `/hourly`, `/guess`…), on a
 * game's own page (`info`: `/info`, `/info/hourly`, `/info/guess`), or
 * anywhere else (`null`: the legal pages). The game itself is `useGame()`.
 */
export function usePageSection() {
  const route = useRoute();
  const baseName = useRouteBaseName();
  return computed<'info' | 'play' | null>(() => {
    const name = String(baseName(route) ?? '');
    if (name === 'info-game') return 'info';
    if (name === 'game' || name.startsWith('rounds-')) return 'play';
    return null;
  });
}
