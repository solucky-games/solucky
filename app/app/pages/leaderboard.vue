<script setup lang="ts">
import { flagEmoji } from '@solucky/client';

import { ALL_GAMES } from '~/utils/play';
import { avatarSrc, nameOf, type Who } from '~/utils/profile';

/**
 * The leaderboard: the players who won the most, this week or of all time,
 * at every game or one, from the games the site's crank saw end
 * (server/utils/stats.ts).
 */
const { t } = useI18n();
const localePath = useLocalePath();

const title = computed(() => t('leaderboard.title'));
const description = computed(() => t('leaderboard.description'));
useSeoMeta({ title, ogTitle: title, description, ogDescription: description });

const when = ref<'week' | 'all'>('week');
const game = ref<number | 'any'>('any');
const periods = computed(() => [
  { label: t('leaderboard.week'), value: 'week' },
  { label: t('leaderboard.all'), value: 'all' },
]);
const games = computed(() => [
  { label: t('leaderboard.allGames'), value: 'any' as const },
  ...ALL_GAMES.map(({ kind, slug }) => ({ label: t(`games.${slug}.name`), value: kind })),
]);

// In the browser: on Cloudflare the totals live in the Durable Object, like the profiles.
const { data: rows, error } = useFetch<{ a: string; w: number; l: number; d: number; won: number; who: Who }[]>(
  '/api/leaderboard',
  { query: { when, game: computed(() => (game.value === 'any' ? '' : game.value)) }, server: false },
);
</script>

<template>
  <UContainer class="max-w-3xl space-y-7 py-8 sm:py-12">
    <header class="rise space-y-2">
      <h1 class="text-3xl font-light tracking-tight sm:text-4xl">{{ title }}</h1>
      <p class="text-sm text-muted">{{ description }}</p>
    </header>

    <div class="flex flex-wrap items-center gap-3">
      <UTabs v-model="when" :items="periods" :content="false" size="sm" />
      <USelect v-model="game" :items="games" size="sm" class="min-w-44" :aria-label="t('leaderboard.game')" />
    </div>

    <LotterySurface class="rise p-3 sm:p-5" style="--rise: 1">
      <UAlert
        v-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-cloud-off"
        class="shadow-(--neu-in-sm)"
        :title="t('leaderboard.failed')"
      />
      <div v-else-if="!rows" class="space-y-2">
        <USkeleton v-for="i in 5" :key="i" class="h-12 rounded-2xl" />
      </div>
      <p v-else-if="!rows.length" class="p-4 text-sm text-muted">{{ t('leaderboard.empty') }}</p>
      <ol v-else class="space-y-2">
        <li v-for="(row, i) in rows" :key="row.a">
          <NuxtLink
            :to="localePath(`/${row.who.name ?? row.a}`)"
            class="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl px-3 py-2.5 shadow-(--neu-in-sm) hover:text-highlighted sm:grid-cols-[2rem_minmax(0,1fr)_auto_auto]"
          >
            <span class="font-mono text-muted">{{ i + 1 }}</span>
            <span class="flex min-w-0 items-center gap-2">
              <img
                :src="avatarSrc(row.who)"
                alt=""
                class="size-7 shrink-0 rounded-lg shadow-(--neu-xs) [image-rendering:pixelated]"
              />
              <span class="truncate" dir="ltr">{{ nameOf(row.who.name, row.a) }}</span>
              <span v-if="row.who.cc" aria-hidden="true">{{ flagEmoji(row.who.cc) }}</span>
            </span>
            <span class="hidden font-mono text-xs whitespace-nowrap text-muted sm:block">
              {{ t('leaderboard.record', { w: row.w, l: row.l, d: row.d }) }}
            </span>
            <span class="font-mono whitespace-nowrap text-highlighted"
              ><ChipsGlyph class="me-0.5" />{{ formatNumber(row.won) }}</span
            >
          </NuxtLink>
        </li>
      </ol>
    </LotterySurface>

    <p class="text-xs text-muted">{{ t('leaderboard.counts') }}</p>
  </UContainer>
</template>
