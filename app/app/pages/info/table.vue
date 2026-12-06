<script setup lang="ts">
import { TURN_SECONDS } from '~/utils/blackjack';
import { TABLE_ICONS, type TableGame } from '~/utils/play';

// A table game's own page, how it plays: `/info/poker`, `/info/blackjack`,
// `/info/baccarat` and `/info/queens` (the lotteries' are `info/[[game]].vue`).
// It says it in the room's own words, and leaves out what the chain decides
// (entries, fees), which the room shows live.
definePageMeta({ path: '/info/:game(poker|blackjack|baccarat|queens)' });

const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();
const game = computed(() => String(route.params.game) as TableGame);
const name = computed(() => t(`games.${game.value}.name`));
const lead = computed(() => t(`games.${game.value}.description`));
const room = computed(() => localePath(playPath(game.value)));

const title = computed(() => `${t('landing.title', { game: name.value })} · S☉Lucky`);
useSeoMeta({ title, ogTitle: title, description: lead, ogDescription: lead });

// What each room says of how it plays, in order: the table, who deals, how the pot is held and paid.
const RULES: Record<TableGame, readonly string[]> = {
  poker: ['poker.intro', 'poker.rules'],
  blackjack: ['blackjack.intro', 'blackjack.rules'],
  baccarat: ['baccarat.rules'],
  queens: ['deal', 'moves', 'first', 'win', 'draw', 'clock', 'pay', 'chain'].map((id) => `queens.how.${id}`),
};
const rules = computed(() => RULES[game.value].map((key) => t(key, { s: TURN_SECONDS })));
</script>

<template>
  <div>
    <section class="overflow-hidden">
      <UContainer
        class="grid items-center gap-12 py-10 sm:py-20 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-10 lg:py-24"
      >
        <div>
          <LandingSectionTag class="rise" style="--rise: 0" :label="t(`${game}.tag`)" />
          <h1
            class="rise mt-7 text-5xl leading-[1.02] font-light tracking-tight text-highlighted sm:text-7xl"
            style="--rise: 1"
          >
            <span class="text-lucky inline-block pb-1">{{ name }}</span>
          </h1>
          <p class="rise mt-7 max-w-xl text-lg text-pretty text-muted" style="--rise: 2">{{ lead }}</p>
          <div class="rise mt-10 flex flex-wrap gap-4" style="--rise: 3">
            <UButton
              :label="t('home.playNow')"
              :to="room"
              size="xl"
              :icon="TABLE_ICONS[game]"
              class="bg-lucky rounded-2xl px-6 font-medium text-white shadow-(--neu-accent) hover:opacity-95 active:shadow-(--neu-in-sm)"
            />
            <UButton
              :label="t('home.howItWorks')"
              to="#how-it-works"
              size="xl"
              color="neutral"
              variant="outline"
              trailing-icon="i-lucide-arrow-down"
              class="rounded-2xl px-6"
            />
          </div>
        </div>
        <div
          class="rise mx-auto grid size-64 place-items-center rounded-full shadow-(--neu-lg) sm:size-80"
          style="--rise: 2"
        >
          <UIcon :name="TABLE_ICONS[game]" class="bg-lucky size-32 sm:size-40" />
        </div>
      </UContainer>
    </section>

    <section id="how-it-works" class="py-12 sm:py-24">
      <UContainer>
        <LandingSectionHead :tag="t('home.how.tag')" :title="name" />
        <ol class="reveal-stagger mx-auto grid max-w-2xl gap-5">
          <li
            v-for="(rule, i) in rules"
            :key="i"
            class="flex gap-5 rounded-[2rem] bg-default p-6 shadow-(--neu)"
          >
            <span class="font-mono text-sm text-dimmed" dir="ltr">0{{ i + 1 }}</span>
            <p class="text-pretty text-muted">{{ rule }}</p>
          </li>
        </ol>
        <div class="reveal mt-12 flex justify-center">
          <UButton
            :label="t('home.playNow')"
            :to="room"
            size="xl"
            :icon="TABLE_ICONS[game]"
            class="bg-lucky rounded-2xl px-7 font-medium text-white shadow-(--neu-accent) hover:opacity-95 active:shadow-(--neu-in-sm)"
          />
        </div>
      </UContainer>
    </section>
  </div>
</template>
