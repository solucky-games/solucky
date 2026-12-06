<script setup lang="ts">
import { GAME_SLUGS, gameFromSlug, GameKind, isLottery } from '@solucky/client';

import { HOME_GAME, TABLE_GAMES } from '~/utils/play';

// Each game's own page, how it plays and its rules: `/info` for the roulette,
// `/info/daily`, `/info/hourly` and `/info/guess` for the others. The game's
// table links here; the header's game tabs switch between them.
definePageMeta({
  validate: (route) => {
    const slug = String(route.params.game ?? '');
    return !slug || (slug !== HOME_GAME && gameFromSlug(slug) !== null);
  },
});

const { t, localeProperties } = useI18n();
const localePath = useLocalePath();
const config = useRuntimeConfig().public;
const { isMainnet, clusterLabel } = useSolana();

const game = useGame();
const slug = computed(() => GAME_SLUGS[game.value]);
const lottery = computed(() => isLottery(game.value));
const name = computed(() => t(`games.${slug.value}.name`));

// The on-chain config decides the range. The server renders the env's copy of
// it; the browser switches to the config's once it loads.
const { maxNumber, config: chain } = useLottery();
const max = computed(() => formatNumber(maxNumber.value));
// The lotteries' and Guess's range, whichever game the page is about (the roulette's wheel is its own).
const lotteryMax = computed(() => chain.value?.data.maxNumber ?? Number(config.maxNumber));
const lead = computed(() => t(`landing.${slug.value}.lead`, { max: max.value }));

const title = computed(() => `${t('landing.title', { game: name.value })} · S☉Lucky`);
useSeoMeta({ title, ogTitle: title, description: lead, ogDescription: lead });

// The winner's share of a pot (`prizeFor`), and the rest: the fee and the carry-over.
const intl = useIntlLocale();
const percent = computed(() => new Intl.NumberFormat(intl.value, { style: 'percent' }));
// The roulette pays its winners half of a round's bets; the rest, less the fee, goes to its weekly pot.
const roulette = computed(() => slug.value === 'roulette');
const winnerShare = computed(() => (roulette.value ? 0.5 : 0.8));
const share = computed(() => percent.value.format(winnerShare.value));
const rest = computed(() => percent.value.format(1 - winnerShare.value));

// Each game's four steps, under landing.<game>.steps.
const STEPS = {
  lottery: [
    { id: 'wallet', icon: 'i-lucide-wallet' },
    { id: 'number', icon: 'i-lucide-hash' },
    { id: 'pot', icon: 'i-lucide-trending-up' },
    { id: 'win', icon: 'i-lucide-trophy' },
  ],
  guess: [
    { id: 'wallet', icon: 'i-lucide-wallet' },
    { id: 'guess', icon: 'i-lucide-crosshair' },
    { id: 'check', icon: 'i-lucide-radar' },
    { id: 'win', icon: 'i-lucide-trophy' },
  ],
} as const;
const steps = computed(() =>
  (lottery.value ? STEPS.lottery : STEPS.guess).map((step) => ({
    ...step,
    title: t(`landing.${slug.value}.steps.${step.id}.title`),
    description: t(`landing.${slug.value}.steps.${step.id}.description`, { max: max.value }),
    when: t(`landing.${slug.value}.steps.${step.id}.when`),
  })),
);

// The rules the program enforces, under home.fairness.rules; Guess's draw is a check.
const fairness = computed(() => [
  { id: 'locked', icon: 'i-lucide-lock' },
  { id: lottery.value ? 'draw' : 'guessDraw', icon: 'i-lucide-dices' },
  { id: 'anyone', icon: 'i-lucide-users' },
  { id: lottery.value ? 'browser' : 'guessBrowser', icon: 'i-lucide-search-check' },
  { id: 'limits', icon: 'i-lucide-shield-check' },
  { id: 'open', icon: 'i-lucide-code' },
]);

// The questions, under home.faq.items: the roulette's and Guess's own ones come second on their pages only.
const faq = computed(() =>
  [
    'what',
    ...(game.value === GameKind.Roulette ? ['roulette'] : lottery.value ? [] : ['guess']),
    'real',
    'price',
    'odds',
    'draw',
    'country',
    'validator',
  ].map((id) => ({
    label: t(`home.faq.items.${id}.q`),
    // “Is this real money?” has its own answer where tickets cost test SOL.
    content:
      id === 'real' && !isMainnet
        ? t('home.faq.items.real.test', { cluster: clusterLabel })
        : t(`home.faq.items.${id}.a`, { max: max.value }),
  })),
);

// The other games, in the order of their kinds.
const others = computed(() => GAME_SLUGS.map((_, kind) => kind).filter((kind) => kind !== game.value));

// Structured data, in the page's language: what S☉Lucky is, its games, how this one plays, the questions.
const origin = (config.siteUrl || config.i18n?.baseUrl || useRequestURL().origin).replace(/\/$/, '');
const absolute = (path: string) => `${origin}${path === '/' ? '/' : path}`;
useHead(() => ({
  script: [
    {
      key: 'ld-home',
      type: 'application/ld+json',
      innerHTML: jsonLd(
        homeGraph({
          origin,
          url: absolute(localePath(infoPath(slug.value))),
          language: localeProperties.value.language ?? 'en',
          title: title.value,
          description: lead.value,
          lead: t('home.lead'),
          image: absolute(shareImagePath(slug.value)),
          imageAlt: t('meta.ogImageAlt'),
          operator: OPERATOR,
          profiles: [config.githubUrl, config.twitterUrl, config.discordUrl].filter(Boolean),
          repository: config.githubUrl,
          gamesTitle: t('games.title'),
          games: [
            ...GAME_SLUGS.map((s) => ({
              name: t(`games.${s}.name`),
              description: t(`games.${s}.description`),
              url: absolute(localePath(infoPath(s))),
            })),
            // The table games have their room for a page.
            ...TABLE_GAMES.map((s) => ({
              name: t(`games.${s}.name`),
              description: t(`games.${s}.description`),
              url: absolute(localePath(playPath(s))),
            })),
          ],
          howTitle: t(`landing.${slug.value}.how.title`),
          howDescription: t(`landing.${slug.value}.how.description`),
          steps: steps.value.map((step) => ({ name: step.title, text: step.description })),
          faq: faq.value.map((item) => ({ question: item.label, answer: item.content })),
          playUrl: absolute(localePath('/')),
        }),
      ),
    },
  ],
}));
</script>

<template>
  <div>
    <!-- Hero: the game's headline and its dial (scripts/og.ts lays the home page's out as the share card by its data-hero marks). -->
    <section class="overflow-hidden" data-hero>
      <UContainer
        class="grid items-center gap-12 py-10 sm:gap-14 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10 lg:py-24"
      >
        <div data-hero-text>
          <span
            class="kicker rise inline-flex items-center gap-2.5 rounded-full py-1.5 ps-2 pe-3.5 shadow-(--neu-in-sm)"
            style="--rise: 0"
          >
            <LandingGameEmblem :kind="game" size="size-5" />
            {{ t(`landing.${slug}.kicker`) }}
          </span>
          <h1
            class="mt-7 text-[2.75rem] leading-[1.02] font-light tracking-tight wrap-break-word text-highlighted min-[24rem]:text-5xl sm:text-7xl"
          >
            <span class="rise inline-block" style="--rise: 1">{{ t(`landing.${slug}.title`) }}</span><br />
            <span class="rise text-lucky inline-block pb-1 font-normal" style="--rise: 2">{{
              t(`landing.${slug}.titleEnd`)
            }}</span>
          </h1>
          <p class="rise mt-7 max-w-xl text-lg text-pretty text-muted" style="--rise: 3" data-hero-more>
            {{ lead }}
          </p>
          <div class="rise mt-10 flex flex-wrap gap-4" style="--rise: 4" data-hero-more>
            <UButton
              :label="t('home.playNow')"
              :to="localePath(playPath(slug))"
              size="xl"
              icon="i-lucide-ticket"
              class="bg-lucky rounded-2xl px-6 font-medium text-white shadow-(--neu-accent) hover:opacity-95 active:shadow-(--neu-in-sm)"
            />
            <UButton
              :label="t('home.howItWorks')"
              to="#how-it-works"
              size="xl"
              color="neutral"
              variant="outline"
              trailing-icon="i-lucide-arrow-down"
              :ui="{ trailingIcon: 'transition-transform group-hover:translate-y-0.5' }"
              class="group rounded-2xl px-6"
            />
          </div>
        </div>

        <div class="dial-in" data-hero-dial>
          <LandingHeroDial :kind="game">
            <ClientOnly>
              <LazyLandingHeroDialLive :kind="game" />
            </ClientOnly>
          </LandingHeroDial>
          <!-- The round's counters; the tray keeps its height while they load. -->
          <div
            class="mx-auto mt-10 grid min-h-[4.75rem] max-w-[30rem] grid-cols-3 rounded-3xl py-3.5 shadow-(--neu-in-sm)"
            data-hero-more
          >
            <ClientOnly>
              <LazyLandingHeroStats :kind="game" />
            </ClientOnly>
          </div>
        </div>
      </UContainer>
    </section>

    <!-- How it works: the game's four steps, and the winner's share. -->
    <section id="how-it-works" class="py-12 sm:py-24">
      <UContainer>
        <LandingSectionHead
          :tag="t('home.how.tag')"
          :title="t(`landing.${slug}.how.title`)"
          :description="t(`landing.${slug}.how.description`)"
        />
        <ol class="reveal-stagger grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <li
            v-for="(step, index) in steps"
            :key="step.id"
            class="flex flex-col rounded-[2rem] bg-default p-6 shadow-(--neu)"
            :style="{ '--i': index }"
          >
            <div class="flex items-center justify-between">
              <span class="grid size-12 place-items-center rounded-full text-primary shadow-(--neu-in-sm)">
                <UIcon :name="step.icon" class="size-5" />
              </span>
              <span class="font-mono text-sm text-dimmed" dir="ltr">0{{ index + 1 }}</span>
            </div>
            <h3 class="mt-6 text-lg font-medium text-highlighted">{{ step.title }}</h3>
            <p class="mt-2 text-sm text-pretty text-muted">{{ step.description }}</p>
            <p class="kicker mt-auto pt-6 text-[0.6rem]">{{ step.when }}</p>
          </li>
        </ol>

        <!-- The winner's share of every pot. -->
        <div
          class="reveal mt-16 grid items-center gap-8 rounded-[2.5rem] bg-default p-8 shadow-(--neu) sm:p-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-14"
        >
          <p class="readout text-7xl leading-none sm:text-8xl" aria-hidden="true">{{ share }}</p>
          <div>
            <h3 class="text-xl font-medium text-highlighted">
              <span class="sr-only">{{ share }}</span>
              {{ t(roulette ? 'home.split.rouletteTitle' : 'home.split.title') }}
            </h3>
            <p class="mt-2 text-sm text-pretty text-muted">
              {{ t(roulette ? 'home.split.rouletteLead' : 'home.split.lead', { rest }) }}
            </p>
            <div class="gauge mt-6 h-3" :style="{ '--p': winnerShare }" aria-hidden="true"><i /></div>
            <p class="kicker mt-3 flex justify-between gap-4 text-[0.6rem]">
              <span>{{ t('home.split.winner') }}</span>
              <span>{{ t('home.split.fee') }} · {{ t('home.split.carry') }}</span>
            </p>
          </div>
        </div>
      </UContainer>
    </section>

    <!-- The game's winners, straight from the program's accounts. -->
    <section id="winners" class="py-12 sm:py-24">
      <UContainer>
        <LandingSectionHead
          :tag="t('home.winners.tag')"
          :title="t('home.winners.title')"
          :description="t('home.winners.description')"
        />
        <LandingWinners :kind="game" />
      </UContainer>
    </section>

    <!-- Fairness: the rules the program enforces. -->
    <section id="fairness" class="py-12 sm:py-24">
      <UContainer>
        <LandingSectionHead
          :tag="t('home.fairness.tag')"
          :title="t('home.fairness.title')"
          :description="t('home.fairness.description')"
        />
        <ol class="reveal-stagger grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <li
            v-for="(rule, index) in fairness"
            :key="rule.id"
            class="rounded-[2rem] p-6 shadow-(--neu-in-sm)"
            :style="{ '--i': index % 3 }"
          >
            <span class="grid size-11 place-items-center rounded-full bg-default text-primary shadow-(--neu-sm)">
              <UIcon :name="rule.icon" class="size-5" />
            </span>
            <h3 class="mt-5 font-medium text-highlighted">{{ t(`home.fairness.rules.${rule.id}.title`) }}</h3>
            <p class="mt-2 text-sm text-pretty text-muted">{{ t(`home.fairness.rules.${rule.id}.description`) }}</p>
          </li>
        </ol>
      </UContainer>
    </section>

    <!-- Questions. -->
    <section id="faq" class="py-12 sm:py-24">
      <UContainer class="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:items-start">
        <!-- Below xl the header has a second row (the game tabs), so the column sticks lower. -->
        <div class="lg:sticky lg:top-36 xl:top-28">
          <LandingSectionHead
            :tag="t('home.faq.tag')"
            :title="t('home.faq.title')"
            :description="t('home.faq.description')"
            stacked
          >
            <UButton
              v-if="config.githubUrl"
              :label="t('home.faq.readCode')"
              :to="config.githubUrl"
              target="_blank"
              color="neutral"
              variant="outline"
              icon="i-simple-icons-github"
            />
          </LandingSectionHead>
        </div>
        <UAccordion
          :items="faq"
          type="multiple"
          class="reveal rounded-[2rem] bg-default px-6 shadow-(--neu) sm:px-8"
          :ui="{
            trigger: 'py-5 text-base font-medium text-highlighted hover:text-primary',
            trailingIcon: 'text-primary transition-transform duration-300',
            body: 'text-pretty text-muted',
          }"
        />
      </UContainer>
    </section>

    <!-- The other games. -->
    <section id="games" class="py-12 sm:py-24">
      <UContainer>
        <LandingSectionHead
          :tag="t('games.tag')"
          :title="t('games.others')"
          :description="t('games.description', { max: formatNumber(lotteryMax) })"
        />
        <div class="reveal-stagger mx-auto grid max-w-6xl gap-8 md:grid-cols-2 lg:grid-cols-3">
          <div v-for="(kind, i) in others" :key="kind" :style="{ '--i': i }">
            <LandingGameCard :kind="kind" />
          </div>
        </div>
      </UContainer>
    </section>

    <!-- The call to play this game. -->
    <section class="py-12 sm:py-24">
      <UContainer>
        <div class="reveal rounded-[2.5rem] bg-default px-6 py-12 text-center shadow-(--neu-lg) sm:py-20">
          <p class="kicker inline-flex items-center gap-2.5">
            <span class="led-dot animate-breathe text-secondary" aria-hidden="true" />
            {{ t(`landing.${slug}.cta.kicker`) }}
          </p>
          <h2
            class="mx-auto mt-5 max-w-xl text-4xl font-light tracking-tight text-balance text-highlighted sm:text-5xl"
          >
            {{ t(`landing.${slug}.cta.title`) }}
          </h2>
          <p class="mx-auto mt-4 max-w-md text-lg text-pretty text-muted">
            {{ t(`landing.${slug}.cta.description`) }}
          </p>
          <UButton
            :label="t('home.playNow')"
            :to="localePath(playPath(slug))"
            size="xl"
            icon="i-lucide-ticket"
            class="bg-lucky mt-10 rounded-2xl px-7 font-medium text-white shadow-(--neu-accent) hover:opacity-95 active:shadow-(--neu-in-sm)"
          />
        </div>
      </UContainer>
    </section>
  </div>
</template>

<style scoped>
/* The dial settles in after the headline. */
@media (prefers-reduced-motion: no-preference) {
  .dial-in {
    animation: dial-in 1.2s var(--ease-out-expo) 0.2s both;
  }
}

@keyframes dial-in {
  from {
    opacity: 0;
    scale: 0.94;
  }
}
</style>
