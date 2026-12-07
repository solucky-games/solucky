<script setup lang="ts">
import { countryFromBytes, flagEmoji } from '@solucky/client';

/**
 * Beside the roulette's table, in two tabs: the bets of the round on sale
 * (the connected wallet's stakes, number by number, each with where it
 * stands: leading its number, sharing the lead or behind; then every
 * player's bet as it lands), and the past spins in numbers.
 */
const { t } = useI18n();
const { named } = useWho();
const intl = useIntlLocale();
const { board, bets, myStakes, myChance, loading } = useLottery();
const { address, connected } = useWallet();
const { explorer } = useSolana();

const tab = ref<'bets' | 'spins'>('bets');
const tabs = computed(() => [
  { label: t('stat.bets'), value: 'bets', badge: bets.value.length || undefined },
  { label: t('roulette.stats.tab'), value: 'spins' },
]);

/** Your stakes, the highest first. */
const stakes = computed(() =>
  myStakes.value
    .map((stake, n) => {
      const top = board.value.top[n] ?? 0n;
      const state = stake < top ? 'behind' : (board.value.ties[n] ?? 0) > 1 ? 'sharing' : 'leading';
      return { n, stake, state } as const;
    })
    .filter(({ stake }) => stake > 0n)
    .sort((a, b) => (a.stake === b.stake ? a.n - b.n : a.stake > b.stake ? -1 : 1)),
);
const TONE = { leading: 'text-success', sharing: 'text-info', behind: 'text-warning' } as const;

/** Every bet of the round, the biggest first. */
const rows = computed(() =>
  bets.value
    .map(({ address: key, data }) => {
      const placed = data.stakes.filter((stake) => stake > 0n);
      return {
        key,
        owner: data.owner,
        cc: countryFromBytes(data.country),
        numbers: placed.length,
        total: placed.reduce((a, b) => a + b, 0n),
      };
    })
    .sort((a, b) => (a.total === b.total ? 0 : a.total > b.total ? -1 : 1)),
);
</script>

<template>
  <LotterySurface>
    <div class="flex h-full flex-col gap-6 p-5 sm:p-7">
      <UTabs v-model="tab" :items="tabs" :content="false" variant="pill" size="sm" color="neutral" />
      <RouletteSpins v-if="tab === 'spins'" />
      <section v-if="tab === 'bets'">
        <header class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 class="kicker flex items-center gap-2">
            <UIcon name="i-lucide-coins" class="size-4 text-primary" />
            {{ t('stat.yourBets') }}
            <span class="font-mono text-highlighted tabular-nums">{{ stakes.length }}</span>
          </h2>
          <p v-if="myChance !== null" class="flex items-baseline gap-2">
            <span class="kicker text-[0.65rem]">{{ t('stat.winChance') }}</span>
            <LotteryPercent :ratio="myChance" class="font-mono text-lg text-secondary tabular-nums" />
          </p>
        </header>
        <ul v-if="stakes.length" class="mt-4 max-h-56 space-y-1 overflow-y-auto overscroll-contain text-sm">
          <li
            v-for="row in stakes"
            :key="row.n"
            class="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-3 py-1.5 shadow-(--neu-xs)"
          >
            <span class="font-mono text-highlighted tabular-nums" dir="ltr">{{ formatNumber(row.n) }}</span>
            <span class="font-mono text-toned tabular-nums" dir="ltr"
              ><ChipsGlyph class="me-0.5" />{{ formatNumber(row.stake) }}</span
            >
            <span class="kicker text-[0.6rem]" :class="TONE[row.state]">{{ t(`roulette.${row.state}`) }}</span>
          </li>
        </ul>
        <p v-else class="mt-4 text-sm text-pretty text-muted">
          {{ connected ? t('roulette.yourNone') : t('roulette.connect') }}
        </p>
      </section>

      <section v-if="tab === 'bets'" class="flex min-h-0 flex-1 flex-col">
        <h2 class="kicker mb-3 flex items-center gap-2">
          <span class="live-dot" aria-hidden="true" />
          {{ t('stat.bets') }}
          <span class="ms-auto font-mono tabular-nums" dir="ltr">{{ formatNumber(rows.length) }}</span>
        </h2>
        <!-- On a phone the well is as tall as its bets, up to a point, then scrolls. Wider, it fills what the
             column has left beside the table and scrolls in it, never making the panel taller. -->
        <div class="lg:relative lg:min-h-28 lg:flex-1">
          <div
            class="max-h-80 overflow-y-auto overscroll-contain rounded-[1.25rem] p-2.5 shadow-(--neu-in-sm) lg:absolute lg:inset-0 lg:max-h-none"
          >
            <div v-if="loading" class="space-y-2 p-1">
              <USkeleton v-for="i in 6" :key="i" class="h-5 w-full" />
            </div>
            <UEmpty
              v-else-if="!rows.length"
              icon="i-lucide-coins"
              :title="t('roulette.noBets')"
              variant="naked"
              size="sm"
              class="h-full"
            />
            <ol v-else class="space-y-0.5 text-xs">
              <li
                v-for="row in rows"
                :key="row.key"
                class="grid grid-cols-[minmax(0,1fr)_1.25rem_auto_auto] items-center gap-2 rounded-lg px-2 py-1.5 tabular-nums sm:gap-3"
                :class="row.owner === address ? 'text-primary' : 'text-toned'"
              >
                <ULink
                  :to="explorer('address', row.owner)"
                  target="_blank"
                  class="truncate font-mono hover:text-primary"
                  :title="row.owner"
                  dir="ltr"
                >
                  {{ named(row.owner, 5) }}
                </ULink>
                <span class="text-center" :title="countryName(row.cc, intl, t('country.private'))">
                  {{ flagEmoji(row.cc) }}
                </span>
                <span class="text-muted">{{ t('roulette.numbers', { n: row.numbers }, row.numbers) }}</span>
                <span class="text-end font-mono whitespace-nowrap text-highlighted" dir="ltr">
                  <ChipsGlyph class="me-0.5" />{{ formatNumber(row.total) }}
                </span>
              </li>
            </ol>
          </div>
        </div>
      </section>
    </div>
  </LotterySurface>
</template>
