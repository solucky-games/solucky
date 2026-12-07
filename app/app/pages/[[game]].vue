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
 * in) from a switch (the view transition cross-fades and the header's game
 * pill glides to the new game): a switch mounts the new page while the old
 * one is still up, or right after it left.
 */
let mounted = 0;
let leftAt = 0;
</script>

<template>
  <div class="relative" :class="{ arriving }">
    <UContainer class="space-y-7 py-6 sm:py-9">
      <!-- Test money: one line, with the way to get some a tap away. -->
      <div
        v-if="!isMainnet"
        class="enter flex items-center gap-3 rounded-full py-1.5 ps-4 pe-1.5 text-sm text-warning shadow-(--neu-in-sm)"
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

      <RouletteStage v-if="roulette" class="enter" style="--i: 1" />
      <LotteryStage v-else class="enter" style="--i: 1" />

      <!--
        The game takes two thirds, on the left (the roulette at its casino
        table, the others at the number line), with the past draws under it;
        the right third, beside both, is the table's life: who is here and the
        tickets in play, the list growing to keep the column as tall as the
        left one. The roulette's column stops at its table, with the spins in
        numbers under its bets, and its past draws take the whole width. Phones
        stack them: the game, the table's life, the past draws.
      -->
      <div class="grid grid-cols-1 gap-7 lg:grid-cols-3">
        <RouletteTable v-if="roulette" class="enter lg:col-span-2" style="--i: 2" />
        <LotteryPlayPanel v-else class="enter lg:col-span-2" style="--i: 2" />
        <div class="flex min-w-0 flex-col gap-7 lg:col-start-3 lg:row-start-1" :class="{ 'lg:row-span-2': !roulette }">
          <LotteryLiveBar class="enter" style="--i: 3" :feed="feed" />
          <template v-if="roulette">
            <RouletteBetsPanel class="enter lg:flex-1" style="--i: 4" />
            <RouletteSpins class="enter" style="--i: 5" />
          </template>
          <LotteryTicketsPanel v-else class="enter lg:flex-1" style="--i: 4" />
        </div>
        <LotteryHistoryPanel class="enter" :class="roulette ? 'lg:col-span-3' : 'lg:col-span-2'" style="--i: 6" />
      </div>
    </UContainer>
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
