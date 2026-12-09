<script setup lang="ts">
import { GAME_SLUGS, GameKind } from '@solucky/client';

// A game's table: the roulette's is the site's home (`/`), the others are
// `/daily`, `/hourly` and `/guess` (`/roulette` redirects home, see
// nuxt.config.ts). Each game's own page, how it plays, is under `/info`
// (pages/info/[[game]].vue). The path names the games (`GAME_SLUGS` but the
// home game, test/routes.test.ts checks), so every other `/<name>` is a
// player's page (pages/[player].vue).
definePageMeta({ path: '/:game(daily|hourly|guess)?' });

const { t } = useI18n();
const game = useGame();
const roulette = computed(() => game.value === GameKind.Roulette);

const title = computed(() => `${t(`games.${GAME_SLUGS[game.value]}.name`)} · S☉Lucky`);
useSeoMeta({
  title,
  ogTitle: title,
  description: () => t('play.description'),
  ogDescription: () => t('play.description'),
});

const { error, refresh } = useLottery();
const { cluster, clusterLabel, isMainnet } = useSolana();
const { address } = useWallet();
const { feed } = useTableFeed();

// The retry button spins until the reload answers, whatever the game's own loading state says.
const retrying = ref(false);
async function retry() {
  retrying.value = true;
  try {
    await refresh();
  } finally {
    retrying.value = false;
  }
}

const arriving = mounted === 0 && Date.now() - leftAt > 1_000;
onMounted(() => mounted++);
onBeforeUnmount(() => {
  mounted--;
  leftAt = Date.now();
});

const testFunds = computed(() =>
  cluster === 'localnet'
    ? {
        text: t('play.localFunds', {
          url: 'http://127.0.0.1:8899',
          command: 'solana airdrop 5 <address> -u localhost',
        }),
        action: [],
      }
    : {
        text: t('play.phantomFunds', { cluster: clusterLabel }),
        action: [
          {
            label: t('play.openFaucet'),
            to: faucetUrl(cluster, address.value) ?? 'https://faucet.solana.com',
            target: '_blank',
            color: 'warning' as const,
            variant: 'outline' as const,
          },
        ],
      },
);
</script>

<script lang="ts">
/**
 * Switching games remounts this page. These tell an arrival (the panels rise
 * in) from a switch (the view transition cross-fades and the dock's game
 * pill glides to the new game): a switch mounts the new page while the old
 * one is still up, or right after it left.
 */
let mounted = 0;
let leftAt = 0;
</script>

<template>
  <div class="relative" :class="{ arriving }">
    <!--
      Over the roulette's table on a phone, the screen is the table's: the
      header's network chip and its faucet button say what the note says.
    -->
    <UContainer
      :class="[
        roulette ? 'space-y-3 pt-3 empty:hidden' : 'space-y-7 py-6 sm:py-9',
        roulette && !error && 'compact:hidden',
      ]"
    >
      <!-- Test money: one line, with the way to get some a tap away. -->
      <div
        v-if="!isMainnet"
        class="enter flex items-center gap-3 rounded-full py-1.5 ps-4 pe-1.5 text-sm text-warning shadow-(--neu-in-sm)"
        :class="{ 'compact:hidden': roulette }"
        style="--i: 0"
        role="note"
      >
        <UIcon name="i-lucide-flask-conical" class="size-4 shrink-0" />
        <p class="min-w-0 flex-1 text-xs font-medium text-pretty sm:text-sm">
          {{ t('play.testMoney', { cluster: clusterLabel }) }}
        </p>
        <UPopover :content="{ align: 'end', sideOffset: 10 }">
          <UButton :label="t('play.fundHow')" icon="i-lucide-droplets" color="warning" variant="outline" size="xs" />
          <template #content>
            <div class="max-w-xs space-y-3 p-4 text-sm text-toned">
              <p class="text-pretty">{{ testFunds.text }}</p>
              <UButton v-for="action in testFunds.action" :key="action.label" v-bind="action" size="sm" />
            </div>
          </template>
        </UPopover>
      </div>
      <UAlert
        v-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-cloud-off"
        class="shadow-(--neu-in-sm)"
        :title="error"
        :actions="[{ label: t('play.retry'), color: 'error', variant: 'outline', loading: retrying, onClick: retry }]"
      />

      <template v-if="!roulette">
        <LotteryStage class="enter" style="--i: 1" />

        <!--
          The game takes two thirds, on the left (the number line), with the
          past draws under it; the right third, beside both, is the table's
          life: who is here and the tickets in play, the list growing to keep
          the column as tall as the left one. Phones stack them: the game, the
          table's life, the past draws.
        -->
        <div class="grid grid-cols-1 gap-7 lg:grid-cols-3">
          <LotteryPlayPanel class="enter lg:col-span-2" style="--i: 2" />
          <div class="flex min-w-0 flex-col gap-7 lg:col-start-3 lg:row-span-2 lg:row-start-1">
            <LotteryLiveBar class="enter" style="--i: 3" :feed="feed" />
            <LotteryTicketsPanel class="enter lg:flex-1" style="--i: 4" />
          </div>
          <LotteryHistoryPanel class="enter lg:col-span-2" style="--i: 6" />
        </div>
      </template>
    </UContainer>
    <!--
      The roulette is its casino table, the whole width of the screen and the
      height between the header and the dock; under it, the table's life and
      your bets side by side, then the past spins, as the casino's board shows them.
    -->
    <template v-if="roulette">
      <RouletteTable class="enter" style="--i: 1" />
      <UContainer class="grid grid-cols-1 gap-7 py-7 sm:py-9 lg:grid-cols-3">
        <LotteryLiveBar class="enter" style="--i: 3" :feed="feed" />
        <RouletteBetsPanel class="enter lg:col-span-2" style="--i: 4" />
        <RouletteSpins class="enter lg:col-span-3" style="--i: 6" />
      </UContainer>
    </template>
    <LotteryDrawReveal />
  </div>
</template>

<style scoped>
/* Arriving at the table: the bar, then the panels, rise into place one after the other. */
@media (prefers-reduced-motion: no-preference) {
  .arriving .enter {
    animation: deal 0.8s var(--ease-out-expo) backwards;
    animation-delay: calc(var(--i, 0) * 90ms + 60ms);
  }
}

@keyframes deal {
  from {
    opacity: 0;
    transform: translateY(1.25rem);
  }
}
</style>
