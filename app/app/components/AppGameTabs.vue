<script setup lang="ts">
import { GAME_SLUGS, type GameKind } from '@solucky/client';

/**
 * The games: the roulette, the table games (`TABLE_GAMES`) and the Lottery,
 * which groups the number games, in the phone's dock at the bottom edge or,
 * with `side`, the sidebar from md up (`collapsed`, only their marks, each
 * named in a tooltip); with `sub`, the Lottery's own games (`LOTTERY_KINDS`),
 * the row the layout shows over their pages. A game's tab carries its mark,
 * its name, its pot and the time to its draw (`AppGameTabsLive`); the
 * Lottery's, its games' pots added up. They switch the page between the
 * games: on a game's own page to the others' pages, and anywhere else to the
 * others' tables. The page's game stands out of the track; its pill carries a
 * view-transition name, so it glides to the next game on a switch. The dock's
 * tabs fill its row in sixths, each mark over its name (and from sm, its pot).
 */
const props = defineProps<{ sub?: boolean; side?: boolean; collapsed?: boolean }>();
const dock = computed(() => !props.sub && !props.side);
/**
 * Each row's track, grid, tabs, marks and names: the subtabs in thirds and
 * the dock's tabs in sixths (each mark over its name), both in a pressed-in
 * track; the sidebar's one over another in its panel, each a row of even
 * height with its pot at the end (collapsed, only their marks).
 */
const look = computed(() => {
  if (props.sub)
    return {
      track: 'rounded-full p-1 shadow-(--neu-in-sm)',
      grid: 'grid-cols-3',
      tab: 'justify-center gap-1 rounded-full px-1.5 py-1 min-[22.5rem]:gap-1.5 sm:gap-2.5 sm:ps-2.5 sm:pe-4',
      emblem: 'size-5 min-[22.5rem]:size-6',
      name: 'text-start',
    };
  if (props.side)
    return {
      track: 'track overflow-y-auto',
      grid: 'grid-cols-1',
      tab: props.collapsed ? 'justify-center rounded-2xl p-1' : 'gap-1.5 rounded-2xl p-1 pe-3',
      emblem: 'size-10 p-2.5',
      name: props.collapsed ? 'sr-only' : 'flex flex-1 items-baseline justify-between gap-2 text-start',
    };
  return {
    track: 'track overflow-x-auto rounded-3xl p-1 shadow-(--neu-in-sm)',
    grid: 'grid-cols-6',
    tab: 'flex-col justify-center gap-0.5 rounded-2xl px-0.5 py-1',
    emblem: 'size-5 min-[22.5rem]:size-6',
    name: 'w-full text-center',
  };
});

type Tab = {
  key: string;
  label: string;
  to: string;
  current: boolean;
  here: 'page' | 'true' | undefined;
  /** A game: its mark and its live readout. */
  kind?: GameKind;
  /** A group's or a table game's mark. */
  icon?: string;
  /** A group: the games whose pots it adds up. */
  kinds?: readonly GameKind[];
};

const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();
const baseName = useRouteBaseName();
const game = useGame();
const section = usePageSection();

// In a bar too crowded for its tabs, their row scrolls sideways: the page's game stays in sight.
const track = useTemplateRef<HTMLElement>('track');
const showCurrent = () =>
  track.value?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
onMounted(showCurrent);
watch(() => route.path, showCurrent, { flush: 'post' });

// A round's page is part of its game without being the page the tab leads to.
const here = (current: boolean, to: string) => (current ? (route.path === to ? 'page' : 'true') : undefined);

function gameTab(kind: GameKind): Tab {
  const slug = GAME_SLUGS[kind];
  const to = localePath(section.value === 'info' ? infoPath(slug) : playPath(slug));
  const current = section.value !== null && kind === game.value;
  return { key: slug, label: t(`games.${slug}.short`), to, current, here: here(current, to), kind };
}

const tabs = computed<Tab[]>(() => {
  if (props.sub) return LOTTERY_KINDS.map(gameTab);
  // The Lottery leads to its first game, or stays on the one the page is about.
  const inLottery = section.value !== null && LOTTERY_KINDS.includes(game.value);
  const lottery = gameTab(inLottery ? game.value : LOTTERY_KINDS[0]!);
  return [
    gameTab(HOME_KIND),
    ...TABLE_GAMES.map((slug): Tab => {
      const to = localePath(`/${slug}`);
      // A game's own pages too (`/poker/<table>`, `/queens/<match>`, `/info/poker`).
      const name = String(baseName(route) ?? '');
      const current =
        name === slug || name.startsWith(`${slug}-`) || (name === 'info-table' && route.params.game === slug);
      return {
        key: slug,
        label: t(`games.${slug}.short`),
        to,
        current,
        here: here(current, to),
        icon: TABLE_ICONS[slug],
      };
    }),
    {
      ...lottery,
      key: 'lottery',
      label: t('games.lottery.short'),
      kind: undefined,
      icon: 'i-lucide-ticket',
      kinds: LOTTERY_KINDS,
    },
  ];
});
</script>

<template>
  <nav
    ref="track"
    :aria-label="props.sub ? t('games.lottery.short') : t('games.tag')"
    class="w-full"
    :class="look.track"
  >
    <ul class="grid gap-1" :class="look.grid">
      <li v-for="g in tabs" :key="g.key" class="min-w-0">
        <UTooltip :text="g.label" :disabled="!props.collapsed" :content="{ side: 'right' }">
          <NuxtLink
            :to="g.to"
            :aria-current="g.here"
            class="tab relative flex items-center"
            :class="[
              look.tab,
              g.current ? 'text-highlighted' : 'text-toned hover:text-highlighted',
              { 'hover:bg-elevated/50': props.side && !g.current },
            ]"
          >
            <!-- The dock's pill and the subtabs' glide each on their own. -->
            <span
              v-if="g.current"
              class="game-pill"
              :style="{ viewTransitionName: props.sub ? 'sub-pill' : 'game-pill' }"
              aria-hidden="true"
            />
            <!-- In the sidebar, the page's game is marked by a stroke of the brand's gradient at its start. -->
            <span
              v-if="props.side && g.current"
              class="absolute inset-y-3 start-0 w-1 rounded-full bg-lucky"
              aria-hidden="true"
            />
            <span
              class="tab-emblem relative shrink-0"
              :class="[look.emblem, { dim: !g.current, 'text-primary': props.side && g.current }]"
            >
              <UIcon v-if="g.icon" :name="g.icon" class="size-full" />
              <LandingGameEmblem v-else-if="g.kind !== undefined" :kind="g.kind" size="size-full" />
            </span>
            <span class="relative min-w-0 leading-tight" :class="look.name">
              <span
                class="block truncate font-medium"
                :class="dock ? 'text-[0.65rem] sm:text-[0.8rem]' : props.side ? 'text-sm' : 'text-[0.8rem]'"
                >{{ g.label }}</span
              >
              <!-- A table game has no pot to show: its name alone. A phone's dock has no room for one. -->
              <ClientOnly v-if="g.kind !== undefined || g.kinds">
                <LazyAppGameTabsLive
                  :key="`${g.key}:${g.current}`"
                  :kind="g.kind"
                  :kinds="g.kinds"
                  :live="g.current && g.kind !== undefined"
                  :class="{ 'max-sm:hidden': dock, 'shrink-0': props.side }"
                />
                <template #fallback>
                  <span
                    class="block font-mono text-[0.65rem] text-muted"
                    :class="{ 'max-sm:hidden': dock, 'shrink-0': props.side }"
                    aria-hidden="true"
                    ><ChipsGlyph class="me-0.5" />…</span
                  >
                </template>
              </ClientOnly>
            </span>
          </NuxtLink>
        </UTooltip>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
/* A crowded bar's row of tabs scrolls with no bar of its own. */
.track {
  scrollbar-width: none;
}

.tab {
  transition: color 0.3s;
}

.tab:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}

/* The other games' marks rest dimmer until hovered. */
.tab-emblem {
  transition: opacity 0.4s;
}

.tab-emblem.dim {
  opacity: 0.75;
}

.tab:hover .tab-emblem.dim {
  opacity: 1;
}

/* The page's game stands out of the track. Its view-transition name (set on the element) makes it glide to the next game on a switch. */
.game-pill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--ui-bg);
  box-shadow: var(--neu-xs);
}
</style>
