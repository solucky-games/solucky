<script setup lang="ts">
import { type Account, type Address, isAddress } from '@solana/kit';
import { fetchOwnerTickets, fetchRoundHeader, fetchWins, flagEmoji, type Round, type Ticket } from '@solucky/client';

import { ALL_GAMES } from '~/utils/play';
import { type Avatar, avatarSrc, NAME_PATTERN } from '~/utils/profile';

/**
 * A player's page: `/<username>`, or `/<address>`, which moves to the
 * username once the wallet has one. Their face, name, flag and address, then
 * the rounds they won and their latest bets, read from the chain. The site's
 * own pages keep their names (`isReservedName`, test/routes.test.ts).
 */
definePageMeta({
  validate: (route) => {
    const id = String(route.params.player);
    return NAME_PATTERN.test(id) || isAddress(id);
  },
});

/** How many bets the page lists. */
const LATEST_BETS = 20;

const route = useRoute();
const { t } = useI18n();
const localePath = useLocalePath();
const toast = useToast();
const { client, explorer, programAddress } = useSolana();
const { address: wallet } = useWallet();
const { open: editing } = useProfile();

const id = computed(() => String(route.params.player));
// In the browser: on Cloudflare the profiles live in the Durable Object, which the page's server render can't reach.
const { data: profile, error } = useFetch<{ a: string; name: string; cc: string | null; av: Avatar }>(
  () => `/api/profile/${id.value}`,
  { server: false },
);

/** The wallet this page is about: the profile's, or the address in the path for a wallet without one. */
const owner = computed(() => (profile.value?.a ?? (isAddress(id.value) ? id.value : null)) as Address | null);
const mine = computed(() => !!owner.value && owner.value === wallet.value);
// The server has no profile (above): a name in the path is the player's name already.
const title = computed(() => nameOf(profile.value?.name ?? (isAddress(id.value) ? null : id.value), id.value));
const summary = () => `${t('player.wins')} · ${t('player.bets')}`;
useSeoMeta({
  title: () => `${title.value} · S☉Lucky`,
  ogTitle: () => `${title.value} · S☉Lucky`,
  description: summary,
  ogDescription: summary,
});

// An unknown name is a missing page; an address always has one. The username, as it was claimed, is the address of the page.
watch(error, (failed) => {
  if (failed && !isAddress(id.value)) showError({ statusCode: 404 });
});
watch(profile, (found) => {
  if (found && found.name !== id.value) void navigateTo(localePath(`/${found.name}`), { replace: true });
});

const wins = ref<Account<Round>[] | null>(null);
const bets = ref<{ ticket: Account<Ticket>; round: Round | null }[] | null>(null);
const chainError = ref<string | null>(null);
async function loadChain(who: Address) {
  const [won, tickets] = await Promise.all([
    fetchWins(client.rpc, who, programAddress),
    fetchOwnerTickets(client.rpc, who, programAddress),
  ]);
  if (who !== owner.value) return;
  wins.value = won;
  const latest = tickets.sort((a, b) => Number(b.data.createdAt - a.data.createdAt)).slice(0, LATEST_BETS);
  // ponytail: one header read per round; a batched getMultipleAccounts if lists grow.
  const rounds = new Map<string, Round | null>();
  await Promise.all(
    [...new Set(latest.map((ticket) => ticket.data.round))].map(async (address) => {
      const round = await fetchRoundHeader(client.rpc, address);
      rounds.set(address, round.exists ? round.data : null);
    }),
  );
  if (who === owner.value)
    bets.value = latest.map((ticket) => ({ ticket, round: rounds.get(ticket.data.round) ?? null }));
}
type Tally = { w: number; l: number; d: number; won: number };
/** Their leaderboard record (server/utils/stats.ts): totals by game (`*` for all) and their latest games. */
const stats = ref<{
  all: Record<string, Tally>;
  week: Record<string, Tally>;
  history: { g: number; ref: string; o: 'w' | 'l' | 'd'; won: number; at: number }[];
} | null>(null);
watch(
  owner,
  (who) => {
    wins.value = bets.value = chainError.value = stats.value = null;
    if (!who || import.meta.server) return;
    loadChain(who).catch((cause) => {
      if (who === owner.value) chainError.value = t('play.rpcError', { reason: friendlyError(cause, t) });
    });
    $fetch<NonNullable<typeof stats.value>>(`/api/stats/${who}`)
      .then((found) => {
        if (who === owner.value) stats.value = found;
      })
      .catch(() => {});
  },
  { immediate: true },
);
const NONE: Tally = { w: 0, l: 0, d: 0, won: 0 };
const totals = computed(() =>
  stats.value
    ? [
        { label: t('leaderboard.week'), tally: stats.value.week['*'] ?? NONE },
        { label: t('leaderboard.all'), tally: stats.value.all['*'] ?? NONE },
      ]
    : [],
);
const intl = useIntlLocale();
const playedAt = (ms: number) => new Date(ms).toLocaleString(intl.value, { dateStyle: 'medium', timeStyle: 'short' });

const NuxtLink = resolveComponent('NuxtLink');
const gameName = (kind: number) => t(`games.${ALL_GAMES.find((game) => game.kind === kind)?.slug}.name`);

async function copy() {
  await navigator.clipboard.writeText(owner.value ?? '');
  toast.add({ title: t('wallet.copied'), icon: 'i-lucide-check', color: 'success', duration: 2_000 });
}
</script>

<template>
  <UContainer class="max-w-3xl space-y-7 py-8 sm:py-12">
    <LotterySurface hero class="rise p-5 sm:p-7">
      <div class="flex flex-wrap items-center gap-5">
        <img
          v-if="owner"
          :src="avatarSrc({ a: owner, av: profile?.av ?? null })"
          alt=""
          class="size-20 shrink-0 rounded-2xl shadow-(--neu-sm) [image-rendering:pixelated] sm:size-24"
        />
        <div class="min-w-0 flex-1">
          <p class="kicker text-[0.65rem]">{{ mine ? t('player.yourPage') : t('player.page') }}</p>
          <h1 class="mt-1 flex items-center gap-2 text-3xl font-light tracking-tight sm:text-4xl">
            <span class="truncate" dir="ltr">{{ title }}</span>
            <span v-if="profile" class="text-2xl" :title="profile.cc ?? undefined">{{ flagEmoji(profile.cc) }}</span>
          </h1>
          <p v-if="owner" class="mt-1 truncate font-mono text-xs text-muted" dir="ltr">{{ owner }}</p>
          <p v-if="owner && !profile" class="mt-2 text-sm text-muted">{{ t('player.noProfile') }}</p>
        </div>
      </div>
      <div v-if="owner" class="mt-5 flex flex-wrap gap-2">
        <UButton
          :label="t('wallet.copy')"
          icon="i-lucide-copy"
          color="neutral"
          variant="soft"
          size="sm"
          @click="copy()"
        />
        <ShareButton :label="t('share.label')" variant="soft" size="sm" />
        <UButton
          v-if="!mine"
          :label="t('queens.challenge')"
          :to="localePath({ path: '/queens', query: { vs: owner } })"
          icon="i-lucide-crown"
          variant="soft"
          size="sm"
        />
        <UButton
          :label="t('wallet.explorer')"
          icon="i-lucide-external-link"
          color="neutral"
          variant="soft"
          size="sm"
          :to="explorer('address', owner)"
          target="_blank"
        />
        <UButton
          v-if="mine"
          :label="t('profile.edit')"
          icon="i-lucide-pencil"
          color="primary"
          variant="soft"
          size="sm"
          @click="editing = true"
        />
      </div>
    </LotterySurface>

    <UAlert
      v-if="chainError"
      color="error"
      variant="subtle"
      icon="i-lucide-cloud-off"
      class="shadow-(--neu-in-sm)"
      :title="chainError"
    />

    <LotterySurface v-if="stats?.history.length" class="rise p-5 sm:p-7" style="--rise: 1">
      <div class="flex items-center justify-between gap-3">
        <h2 class="kicker text-[0.7rem]">{{ t('player.record') }}</h2>
        <UButton
          :to="localePath('/leaderboard')"
          :label="t('leaderboard.title')"
          icon="i-lucide-trophy"
          color="neutral"
          variant="ghost"
          size="sm"
        />
      </div>
      <dl class="mt-4 grid grid-cols-2 gap-3">
        <div v-for="total in totals" :key="total.label" class="rounded-2xl px-4 py-3 shadow-(--neu-in-sm)">
          <dt class="text-xs text-muted">{{ total.label }}</dt>
          <dd class="mt-1 font-mono text-lg text-highlighted">
            <ChipsGlyph class="me-0.5" />{{ formatNumber(total.tally.won) }}
          </dd>
          <dd class="font-mono text-xs text-muted">{{ t('leaderboard.record', total.tally) }}</dd>
        </div>
      </dl>
      <h3 class="kicker mt-6 text-[0.65rem]">{{ t('player.latest') }}</h3>
      <ul class="mt-3 space-y-2">
        <li
          v-for="game in stats.history.slice(0, 10)"
          :key="game.ref"
          class="flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-sm shadow-(--neu-in-sm)"
        >
          <span class="min-w-0">
            <span class="block truncate font-medium">{{ gameName(game.g) }}</span>
            <span class="block truncate text-xs text-muted">{{ playedAt(game.at) }}</span>
          </span>
          <span class="shrink-0 text-end">
            <span class="block" :class="game.o === 'w' ? 'text-primary' : 'text-toned'">{{
              t(`player.outcome.${game.o}`)
            }}</span>
            <span v-if="game.won" class="block font-mono text-xs text-secondary"
              ><ChipsGlyph class="me-0.5" />{{ formatNumber(game.won) }}</span
            >
          </span>
        </li>
      </ul>
    </LotterySurface>

    <LotterySurface class="rise p-5 sm:p-7" style="--rise: 1">
      <h2 class="kicker text-[0.7rem]">{{ t('player.wins') }}</h2>
      <USkeleton v-if="!wins && !chainError" class="mt-4 h-12 rounded-2xl" />
      <p v-else-if="wins && !wins.length" class="mt-3 text-sm text-muted">{{ t('player.noWins') }}</p>
      <ul v-else-if="wins" class="mt-4 space-y-2">
        <li v-for="win in wins" :key="win.address">
          <NuxtLink
            :to="localePath(roundPath(win.data.kind, win.data.period))"
            class="flex items-center justify-between gap-3 rounded-2xl px-4 py-3 shadow-(--neu-in-sm) hover:text-highlighted"
          >
            <span class="min-w-0">
              <span class="block truncate font-medium">{{ gameName(win.data.kind) }}</span>
              <span class="block truncate text-xs text-muted">{{ roundTitle(win.data.kind, win.data.period) }}</span>
            </span>
            <span class="shrink-0 text-end">
              <span class="readout block font-mono" dir="ltr"
                ><ChipsGlyph class="me-0.5" />{{ formatNumber(win.data.payout) }}</span
              >
              <span class="block font-mono text-xs text-muted" dir="ltr"
                >#{{ formatNumber(win.data.winningNumber) }}</span
              >
            </span>
          </NuxtLink>
        </li>
      </ul>
    </LotterySurface>

    <LotterySurface class="rise p-5 sm:p-7" style="--rise: 2">
      <h2 class="kicker text-[0.7rem]">{{ t('player.bets') }}</h2>
      <USkeleton v-if="!bets && !chainError" class="mt-4 h-12 rounded-2xl" />
      <p v-else-if="bets && !bets.length" class="mt-3 text-sm text-muted">{{ t('player.noBets') }}</p>
      <ul v-else-if="bets" class="mt-4 space-y-2">
        <li v-for="{ ticket, round } in bets" :key="ticket.address">
          <component
            :is="round ? NuxtLink : 'div'"
            :to="round ? localePath(roundPath(round.kind, round.period)) : undefined"
            class="flex items-center justify-between gap-3 rounded-2xl px-4 py-3 shadow-(--neu-in-sm)"
            :class="{ 'hover:text-highlighted': round }"
          >
            <span class="min-w-0">
              <span class="block truncate font-medium">{{ round ? gameName(round.kind) : '—' }}</span>
              <span v-if="round" class="block truncate text-xs text-muted">{{
                roundTitle(round.kind, round.period)
              }}</span>
            </span>
            <span class="shrink-0 font-mono" dir="ltr">#{{ formatNumber(ticket.data.number) }}</span>
          </component>
        </li>
      </ul>
    </LotterySurface>
  </UContainer>
</template>
