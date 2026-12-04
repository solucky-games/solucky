<script setup lang="ts">
import { GAME_SLUGS, type GameKind } from '@solucky/client';

import type { SoonGame } from '~/utils/play';

/**
 * The games, in the header: the roulette, the games to come (`SOON_GAMES`,
 * marked "Soon") and the Lottery, which groups the number games; with `sub`,
 * the Lottery's own games (`LOTTERY_KINDS`), the row the layout shows over
 * their pages. A game's tab carries its mark, its name, its pot and the time
 * to its draw (`AppGameTabsLive`); the Lottery's, its games' pots added up.
 * They switch the page between the games: on a game's own page to the
 * others' pages, and anywhere else to the others' tables. The page's game
 * stands out of the track; its pill carries a view-transition name, so it
 * glides to the next game on a switch. `wide` fills the row the tabs get
 * under the bar on narrower screens. On a phone the header's tabs stand in
 * rows of three; from md up they share one row, which scrolls sideways (the
 * page's game kept in sight) if the bar ever gets too crowded for it.
 */
const props = defineProps<{ wide?: boolean; sub?: boolean }>();

type Tab = {
  key: string;
  label: string;
  to: string;
  current: boolean;
  here: 'page' | 'true' | undefined;
  /** A game: its mark and its live readout. */
  kind?: GameKind;
  /** A group's or a coming game's mark. */
  icon?: string;
  /** A group: the games whose pots it adds up. */
  kinds?: readonly GameKind[];
  soon?: boolean;
};

const SOON_ICONS: Record<SoonGame, string> = {
  poker: 'i-lucide-spade',
  blackjack: 'i-lucide-club',
  baccarat: 'i-lucide-diamond',
  queens: 'i-lucide-crown',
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
    ...SOON_GAMES.map((slug): Tab => {
      const to = localePath(`/${slug}`);
      // A game's own pages too (`/poker/<table>`, `/queens/<match>`).
      const name = String(baseName(route) ?? '');
      const current = name === slug || name.startsWith(`${slug}-`);
      return {
        key: slug,
        label: t(`games.${slug}.short`),
        to,
        current,
        here: here(current, to),
        icon: SOON_ICONS[slug],
        soon: !OPEN_GAMES.has(slug),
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
    class="p-1 shadow-(--neu-in-sm)"
    :class="[
      props.wide ? 'w-full' : 'w-max',
      props.sub ? 'rounded-full' : 'track max-w-full overflow-x-auto rounded-3xl md:rounded-full',
    ]"
  >
    <!--
      The subtabs stay in thirds. So do the header's tabs on a phone, in rows of three; from md up they share
      one row, each taking the room its name needs ("Poker" beside "Blackjack") and never shrinking.
    -->
    <ul class="grid grid-cols-3 gap-1" :class="{ 'md:flex': !props.sub }">
      <li v-for="g in tabs" :key="g.key" class="min-w-0" :class="{ 'md:flex-auto md:shrink-0': !props.sub }">
        <NuxtLink
          :to="g.to"
          :aria-current="g.here"
          class="tab relative flex items-center justify-center gap-1 rounded-full px-1.5 py-1 min-[22.5rem]:gap-1.5 sm:gap-2.5 sm:ps-2.5 sm:pe-4"
          :class="[
            g.current ? 'text-highlighted' : 'text-muted hover:text-highlighted',
            // In the phone's rows of three, the marks line up in columns.
            { 'max-md:justify-start': !props.sub },
          ]"
        >
          <!-- The header's pill and the subtabs' glide each on their own. -->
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
          <span class="relative min-w-0 text-start leading-tight">
            <span class="block truncate text-[0.8rem] font-medium">{{ g.label }}</span>
            <span v-if="g.soon" class="block truncate font-mono text-[0.65rem] text-muted">{{ t('games.soon') }}</span>
            <!-- An open card game has no pot to show: its name alone. -->
            <ClientOnly v-else-if="g.kind !== undefined || g.kinds">
              <LazyAppGameTabsLive
                :key="`${g.key}:${g.current}`"
                :kind="g.kind"
                :kinds="g.kinds"
                :live="g.current && g.kind !== undefined"
              />
              <template #fallback>
                <span class="block font-mono text-[0.65rem] text-muted" aria-hidden="true">◎…</span>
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
  opacity: 0.5;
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
