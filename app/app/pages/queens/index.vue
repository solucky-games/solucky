<script setup lang="ts">
import { type Account, isAddress } from '@solana/kit';
import { type Match, MatchResult, MatchStatus, QUEENS_CLOCKS, SLOT_MS } from '@solucky/client';

/**
 * Queens' lobby: your matches, the nine modes (an entry and a clock) to
 * sit down in, the matches being played, to watch, the ones lately over, and
 * how the game plays.
 */
const { t } = useI18n();
const chipsText = useChipsText();
const { named } = useWho();
const localePath = useLocalePath();
const title = computed(() => `${t('games.queens.name')} · S☉Lucky`);
const description = computed(() => t('games.queens.description'));
useSeoMeta({ title, ogTitle: title, description, ogDescription: description });

const queens = useQueens();
const { game, notSetUp, paused, error, busy, wallet, mine, live, recent } = queens;

const STAKES = [0, 1, 2] as const;
const minutes = QUEENS_CLOCKS.map((slots) => (Number(slots) * SLOT_MS) / 60_000);
const matchPath = (address: string) => localePath(`/queens/${address}`);

// `?vs=<address>` (a player's page): the next match opened waits for that player alone.
const route = useRoute();
const vs = computed(() => {
  const value = route.query.vs;
  return typeof value === 'string' && isAddress(value) && value !== wallet.value ? value : null;
});

async function play(stake: number, time: number) {
  const mode = { stake, time };
  const address = vs.value ? await queens.openMatch(mode, vs.value) : await queens.play(mode);
  if (address) await navigateTo(matchPath(address));
}

const modeOf = (data: Match) =>
  t('queens.mode', { amount: chipsText(data.stake), minutes: minutes[data.timeTier] ?? 0 });

function statusOf({ data }: Account<Match>): string {
  if (data.status === MatchStatus.Waiting)
    return data.players[1] === wallet.value ? t('queens.invited') : t('queens.waiting');
  if (data.status === MatchStatus.Dealing) return t('queens.dealing');
  if (data.status === MatchStatus.Playing) return t('queens.inPlay', { n: data.plies });
  return resultOf(data);
}

function resultOf(data: Match): string {
  if (data.result === MatchResult.Draw) return t('queens.drawn');
  const winner = data.players[data.result === MatchResult.Seat0 ? 0 : 1]!;
  return t('queens.wonBy', { player: named(winner), amount: chipsText(data.payout) });
}

const rules = ['deal', 'moves', 'first', 'win', 'draw', 'clock', 'pay', 'chain'] as const;
</script>

<template>
  <UContainer class="space-y-8 py-8 sm:py-12">
    <header data-og-text class="flex flex-col items-center text-center">
      <LandingSectionTag class="rise" style="--rise: 0" :label="t('queens.tag')" />
      <h1 class="rise mt-5 text-4xl font-light tracking-tight sm:text-6xl" style="--rise: 1">
        <span class="text-lucky inline-block pb-1">{{ t('games.queens.name') }}</span>
      </h1>
      <p class="rise mt-3 max-w-xl text-pretty text-muted" style="--rise: 2">{{ description }}</p>
      <UButton
        :to="localePath(infoPath('queens'))"
        :label="t('home.howItWorks')"
        color="neutral"
        variant="link"
        trailing-icon="i-lucide-arrow-right"
        class="rise mt-1 rtl:[&_svg]:rotate-180"
        style="--rise: 3"
      />
    </header>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-cloud-off"
      class="shadow-(--neu-in-sm)"
      :title="error"
    />
    <UAlert
      v-else-if="notSetUp"
      color="neutral"
      variant="subtle"
      icon="i-lucide-info"
      class="shadow-(--neu-in-sm)"
      :title="t('queens.notSetUp')"
    />
    <UAlert
      v-else-if="paused"
      color="warning"
      variant="subtle"
      icon="i-lucide-pause"
      class="shadow-(--neu-in-sm)"
      :title="t('queens.paused')"
    />

    <section v-if="mine.length" class="mx-auto max-w-3xl" :aria-label="t('queens.yours')">
      <h2 class="kicker mb-3 text-xs text-muted">{{ t('queens.yours') }}</h2>
      <ul class="space-y-2">
        <li v-for="m in mine" :key="m.address">
          <NuxtLink
            :to="matchPath(m.address)"
            class="flex items-center justify-between gap-3 rounded-2xl px-4 py-3 shadow-(--neu-sm)"
          >
            <span class="font-medium">{{ modeOf(m.data) }}</span>
            <span class="text-sm text-primary">{{ statusOf(m) }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section v-if="game" class="rise mx-auto max-w-3xl" style="--rise: 3" :aria-label="t('queens.modes')">
      <h2 class="kicker mb-3 text-xs text-muted">{{ t('queens.modes') }}</h2>
      <UAlert
        v-if="vs"
        color="primary"
        variant="subtle"
        icon="i-lucide-crown"
        class="mb-3 shadow-(--neu-in-sm)"
        :title="t('queens.challenging', { player: named(vs) })"
        :actions="[{ label: t('queens.anyone'), to: localePath('/queens'), color: 'neutral', variant: 'ghost' }]"
      />
      <div class="grid grid-cols-3 gap-3">
        <template v-for="stake in STAKES" :key="stake">
          <UButton
            v-for="(m, time) in minutes"
            :key="time"
            color="neutral"
            variant="ghost"
            class="flex-col gap-1 rounded-2xl py-4 shadow-(--neu-sm)"
            :disabled="!wallet || busy || paused"
            data-testid="queens-mode"
            @click="play(stake, time)"
          >
            <span class="font-mono text-lg text-highlighted" dir="ltr"
              ><ChipsGlyph class="me-0.5" />{{ formatNumber(queens.stakeOf(stake) ?? 0n) }}</span
            >
            <span class="text-sm text-muted">{{ t('queens.minutes', { n: m }) }}</span>
            <span
              class="kicker text-[0.6rem]"
              :class="!vs && queens.waitingIn({ stake, time }) ? 'text-primary' : 'text-dimmed'"
            >
              {{ !vs && queens.waitingIn({ stake, time }) ? t('queens.someoneWaits') : t('queens.openOne') }}
            </span>
          </UButton>
        </template>
      </div>
      <p class="mt-3 text-center text-sm text-muted">
        {{ wallet ? t('queens.fee', { percent: game.feeBps / 100 }) : t('queens.connect') }}
      </p>
    </section>

    <div class="mx-auto grid max-w-3xl gap-8 sm:grid-cols-2">
      <section :aria-label="t('queens.live')">
        <h2 class="kicker mb-3 text-xs text-muted">{{ t('queens.live') }}</h2>
        <p v-if="!live.length" class="text-sm text-dimmed">{{ t('queens.noLive') }}</p>
        <ul v-else class="space-y-2">
          <li v-for="m in live" :key="m.address">
            <NuxtLink :to="matchPath(m.address)" class="block rounded-2xl px-4 py-3 shadow-(--neu-in-sm)">
              <span class="block text-sm font-medium">{{ modeOf(m.data) }}</span>
              <span class="block font-mono text-xs text-muted" dir="ltr">
                {{ named(m.data.players[0]!) }} · {{ named(m.data.players[1]!) }}
              </span>
            </NuxtLink>
          </li>
        </ul>
      </section>
      <section :aria-label="t('queens.recent')">
        <h2 class="kicker mb-3 text-xs text-muted">{{ t('queens.recent') }}</h2>
        <p v-if="!recent.length" class="text-sm text-dimmed">{{ t('queens.noRecent') }}</p>
        <ul v-else class="space-y-2">
          <li v-for="m in recent" :key="m.address">
            <NuxtLink :to="matchPath(m.address)" class="block rounded-2xl px-4 py-3 shadow-(--neu-in-sm)">
              <span class="block text-sm font-medium">{{ resultOf(m.data) }}</span>
              <span class="block text-xs text-muted">
                {{ modeOf(m.data) }} · {{ t(`queens.reasons.${QUEENS_REASON_KEYS[m.data.reason]}`) }}
              </span>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </div>

    <section class="mx-auto max-w-3xl" :aria-label="t('queens.howTitle')">
      <h2 class="kicker mb-3 text-xs text-muted">{{ t('queens.howTitle') }}</h2>
      <ul class="space-y-2 text-sm text-pretty text-muted">
        <li v-for="rule in rules" :key="rule" class="rounded-2xl px-4 py-3 shadow-(--neu-in-sm)">
          {{ t(`queens.how.${rule}`) }}
        </li>
      </ul>
    </section>
  </UContainer>
</template>
