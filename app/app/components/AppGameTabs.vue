<script setup lang="ts">
import { GAME_SLUGS, type GameKind } from '@solucky/client';

/**
 * The games, in the dock at the bottom edge: the roulette, the table games (`TABLE_GAMES`)
 * and the Lottery, which groups the number games; with `sub`,
 * the Lottery's own games (`LOTTERY_KINDS`), the row the layout shows over
 * their pages. A game's tab carries its mark, its name, its pot and the time
 * to its draw (`AppGameTabsLive`); the Lottery's, its games' pots added up.
 * They switch the page between the games: on a game's own page to the
 * others' pages, and anywhere else to the others' tables. The page's game
 * stands out of the track; its pill carries a view-transition name, so it
 * glides to the next game on a switch. Below md the dock's tabs fill its row
 * in sixths, each mark over its name (and from sm, its pot); from md up each
 * takes the room its name needs, and the row scrolls sideways (the page's
 * game kept in sight) if it ever gets too crowded.
 */
const props = defineProps<{ sub?: boolean }>();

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
    class="w-full p-1 shadow-(--neu-in-sm)"
    :class="props.sub ? 'rounded-full' : 'track overflow-x-auto rounded-3xl md:w-max md:max-w-full md:rounded-full'"
  >
    <!--
      The subtabs stay in thirds, the dock's tabs in sixths below md; from md up they share one row, each
      taking the room its name needs ("Poker" beside "Blackjack") and never shrinking.
    -->
    <ul class="grid gap-1" :class="props.sub ? 'grid-cols-3' : 'grid-cols-6 md:flex'">
      <li v-for="g in tabs" :key="g.key" class="min-w-0" :class="{ 'md:flex-auto md:shrink-0': !props.sub }">
        <NuxtLink
          :to="g.to"
          :aria-current="g.here"
          class="tab relative flex items-center justify-center py-1"
          :class="[
            g.current ? 'text-highlighted' : 'text-toned hover:text-highlighted',
            props.sub
              ? 'gap-1 rounded-full px-1.5 min-[22.5rem]:gap-1.5 sm:gap-2.5 sm:ps-2.5 sm:pe-4'
              : // Below md, the dock's mark stands over its name.
                'flex-col gap-0.5 rounded-2xl px-0.5 md:flex-row md:gap-2.5 md:rounded-full md:ps-2.5 md:pe-4',
          ]"
        >
          <!-- The dock's pill and the subtabs' glide each on their own. -->
          <span
            v-if="g.current"
            class="game-pill"
            :style="{ viewTransitionName: props.sub ? 'sub-pill' : 'game-pill' }"
            aria-hidden="true"
          />
          <span class="tab-emblem relative size-5 shrink-0 min-[22.5rem]:size-6" :class="{ dim: !g.current }">
            <UIcon v-if="g.icon" :name="g.icon" class="size-full" />
            <LandingGameEmblem v-else-if="g.kind !== undefined" :kind="g.kind" size="size-full" />
          </span>
          <span
            class="relative min-w-0 leading-tight"
            :class="props.sub ? 'text-start' : 'w-full text-center md:w-auto md:text-start'"
          >
            <span
              class="block truncate font-medium"
              :class="props.sub ? 'text-[0.8rem]' : 'text-[0.65rem] sm:text-[0.8rem]'"
              >{{ g.label }}</span
            >
            <!-- A table game has no pot to show: its name alone. A phone's dock has no room for one. -->
            <ClientOnly v-if="g.kind !== undefined || g.kinds">
              <LazyAppGameTabsLive
                :key="`${g.key}:${g.current}`"
                :kind="g.kind"
                :kinds="g.kinds"
                :live="g.current && g.kind !== undefined"
                :class="{ 'max-sm:hidden': !props.sub }"
              />
              <template #fallback>
                <span
                  class="block font-mono text-[0.65rem] text-muted"
                  :class="{ 'max-sm:hidden': !props.sub }"
                  aria-hidden="true"
                  ><ChipsGlyph class="me-0.5" />…</span
                >
              </template>
            </ClientOnly>
          </span>
        </NuxtLink>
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
