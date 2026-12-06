import { readdirSync, readFileSync } from 'node:fs';

import { GAME_SLUGS } from '@solucky/client';
import { describe, expect, it } from 'vitest';

import { HOME_GAME, TABLE_GAMES } from '../app/utils/play';
import { isReservedName } from '../app/utils/profile';

const pages = new URL('../app/pages/', import.meta.url);

// Every `/<name>` that is not one of the site's pages is a player's page (pages/[player].vue).
describe('player pages', () => {
  it('leave the games their tables', () => {
    const table = readFileSync(new URL('[[game]].vue', pages), 'utf8');
    const games = /path: '\/:game\(([^)]+)\)\?'/.exec(table)?.[1]?.split('|');
    expect(games).toEqual(GAME_SLUGS.filter((slug) => slug !== HOME_GAME));
  });

  it('leave the table games their own pages', () => {
    const page = readFileSync(new URL('info/table.vue', pages), 'utf8');
    const games = /path: '\/info\/:game\(([^)]+)\)'/.exec(page)?.[1]?.split('|');
    expect(games).toEqual([...TABLE_GAMES]);
  });

  it('cannot take the name of a page', () => {
    const names = readdirSync(pages)
      .map((entry) => entry.replace(/\.vue$/, ''))
      .filter((name) => !name.startsWith('['));
    expect(names.filter((name) => !isReservedName(name))).toEqual([]);
    for (const slug of GAME_SLUGS) expect(isReservedName(slug.toUpperCase())).toBe(true);
    expect(isReservedName('_nuxt')).toBe(true);
    expect(isReservedName('alex')).toBe(false);
  });
});
