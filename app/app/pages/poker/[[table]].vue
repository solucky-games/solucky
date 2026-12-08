<script setup lang="ts">
import { isAddress } from '@solana/kit';

import type { PokerNews, PokerTerms } from '~/utils/poker';

/**
 * Poker: tournament tables of Texas Hold'em, live. `/poker` is the list of
 * tables and the way to open one; `/poker/<address>` is a table, between its
 * chat (viewers and players) and the list. Anyone watches; a wallet buys
 * chips to sit. What happens at the table comes as toasts too.
 */
const { t } = useI18n();
const chipsText = useChipsText();
const route = useRoute();
const localePath = useLocalePath();
const toast = useToast();
const sound = useSound();
const title = computed(() => `${t('games.poker.name')} · S☉Lucky`);
const description = computed(() => t('games.poker.description'));
const id = computed(() => {
  const param = String(route.params.table ?? '');
  return isAddress(param) ? param : null;
});
// A table is there for a day: only the list is worth indexing.
useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description,
  robots: () => (id.value ? 'noindex' : undefined),
});
const poker = usePoker(id);
const { view, tables, chat, hands, game, busy, wallet, seat, mustSignIn, signedIn, status } = poker;

const opening = ref(false);
const buying = ref<number | null>(null);
const buyOpen = computed({
  get: () => buying.value !== null,
  set: (open) => {
    if (!open) buying.value = null;
  },
});

/** The table sells chips: before its first hand, then while late entry is open. */
const selling = computed(
  () => !!view.value && (view.value.status === 'open' || (view.value.status === 'playing' && !!poker.lateMs.value)),
);
const canSit = computed(() => selling.value && !!wallet.value && seat.value === null && !poker.paused.value);
const mine = computed(() => (view.value && view.value.you !== null ? view.value.seats[view.value.you] : null));
const playing = computed(() => view.value?.status === 'playing' && !!mine.value && mine.value.stack > 0);

async function openTable(terms: PokerTerms) {
  const table = await poker.open(terms);
  if (!table) return;
  opening.value = false;
  await navigateTo(localePath(`/poker/${table}`));
}

async function buyChips(chips: bigint) {
  const at = buying.value;
  if (at === null) return;
  if (await poker.buy(at, chips)) buying.value = null;
}

async function cancelTable() {
  if (await poker.cancel()) await navigateTo(localePath('/poker'));
}

const time = (ms: number) => {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};
const facts = computed(() => {
  const table = view.value;
  if (!table) return [];
  const [sb, bb] = table.blinds;
  return [
    table.hand ? t('poker.hand', { n: table.hand }) : null,
    t('poker.blinds', { sb: formatNumber(sb), bb: formatNumber(bb) }),
    table.status === 'playing' && poker.levelMs.value !== null
      ? t('poker.blindsUp', { time: time(poker.levelMs.value) })
      : null,
    table.status === 'playing'
      ? poker.lateMs.value
        ? t('poker.lateEntry', { time: time(poker.lateMs.value) })
        : t('poker.lateClosed')
      : null,
    t('poker.lobby.prize', { pot: chipsText(tables.value?.find((s) => s.id === table.id)?.pot ?? 0) }),
  ].filter((fact): fact is string => !!fact);
});

const who = (news: { who: { name: string | null; a: string } | null; a: string }) => nameOf(news.who?.name, news.a);
const places = computed(() =>
  (view.value?.places ?? []).map((address, i) => {
    const at = view.value!.seats.find((s) => s?.a === address);
    return t('poker.place', { n: i + 1, name: nameOf(at?.who?.name, address) });
  }),
);

// The table's news, as toasts.
const stopNews = poker.onNews((news: PokerNews) => {
  const ui = { root: 'table-toast' };
  if (news.k === 'sat' || news.k === 'left' || news.k === 'bust') {
    if (news.a === wallet.value) return;
    const icon = { sat: 'i-lucide-armchair', left: 'i-lucide-log-out', bust: 'i-lucide-circle-slash' }[news.k];
    toast.add({ title: t(`poker.news.${news.k}`, { name: who(news) }), icon, color: 'neutral', ui });
  } else if (news.k === 'blinds') {
    const [sb, bb] = news.blinds;
    toast.add({
      title: t('poker.news.blinds', { sb: formatNumber(sb), bb: formatNumber(bb) }),
      icon: 'i-lucide-trending-up',
      color: 'warning',
      ui,
    });
  } else if (news.k === 'over') toast.add({ title: t('poker.news.over'), icon: 'i-lucide-flag', color: 'neutral', ui });
  else if (news.k === 'paid')
    for (const place of news.places) {
      const amount = chipsText(BigInt(place.amount));
      const won = place.a === wallet.value;
      if (won) sound.play('pot');
      toast.add({
        title: won ? t('poker.news.youPaid', { amount }) : t('poker.news.paid', { name: who(place), amount }),
        icon: 'i-lucide-trophy',
        color: 'success',
        duration: won ? 12_000 : 8_000,
        ui: { root: 'table-toast table-toast-win' },
      });
    }
});
onBeforeUnmount(stopNews);

// The table's sounds: a card for each deal and each street, chips for each bet.
watch(
  () => [view.value?.hand ?? 0, view.value?.board.length ?? 0] as const,
  ([hand, board], [handBefore, boardBefore]) => {
    if (hand && (hand !== handBefore || board > boardBefore)) sound.play('card');
  },
);
watch(
  () => view.value?.seats.reduce((sum, at) => sum + (at?.bet ?? 0), 0) ?? 0,
  (bets, before) => {
    if (bets > before) sound.play('chips');
  },
);

// Your move: a sound, and a toast if you are looking elsewhere.
watch(
  () => !!view.value && view.value.turn !== null && view.value.turn === view.value.you,
  (yours) => {
    if (!yours) return;
    sound.play('click');
    if (document.visibilityState !== 'visible')
      toast.add({ title: t('poker.news.yourTurn'), icon: 'i-lucide-hand', ui: { root: 'table-toast' } });
  },
);
</script>

<template>
  <UContainer class="py-6 sm:py-10">
    <header v-if="!id" data-og-text class="flex flex-col items-center text-center">
      <LandingSectionTag class="rise" style="--rise: 0" :label="t('poker.tag')" />
      <h1 class="rise mt-5 text-4xl font-light tracking-tight sm:text-6xl" style="--rise: 1">
        <span class="text-lucky inline-block pb-1">{{ t('games.poker.name') }}</span>
      </h1>
      <p class="rise mt-3 max-w-xl text-pretty text-muted" style="--rise: 2">{{ t('poker.intro') }}</p>
      <UButton
        :to="localePath(infoPath('poker'))"
        :label="t('home.howItWorks')"
        color="neutral"
        variant="link"
        trailing-icon="i-lucide-arrow-right"
        class="rise mt-1 rtl:[&_svg]:rotate-180"
        style="--rise: 3"
      />
    </header>

    <div class="mt-2 space-y-3">
      <UAlert
        v-if="poker.error.value"
        :title="poker.error.value"
        color="error"
        variant="subtle"
        icon="i-lucide-cloud-off"
      />
      <UAlert v-else-if="poker.notSetUp.value" :title="t('poker.notSetUp')" color="warning" variant="subtle" />
      <UAlert v-else-if="poker.paused.value" :title="t('poker.paused')" color="warning" variant="subtle" />
    </div>

    <ClientOnly>
      <!-- A table: its chat, the table and its moves, the other tables. -->
      <div v-if="id" class="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)_minmax(0,19rem)]">
        <div class="order-1 min-w-0 lg:order-2">
          <div class="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <UButton
              :to="localePath('/poker')"
              :label="t('poker.back')"
              icon="i-lucide-arrow-left"
              color="neutral"
              variant="ghost"
              size="sm"
              class="rtl:[&_svg]:rotate-180"
            />
            <ul class="flex flex-1 flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
              <li v-for="fact in facts" :key="fact">{{ fact }}</li>
            </ul>
            <ShareButton size="sm" />
            <WalletNotifyButton />
          </div>

          <template v-if="view">
            <PokerTable
              class="enter px-5 py-10 sm:px-16"
              :view="view"
              :clock="poker.clock.value"
              :start-seconds="poker.startSeconds.value"
              :can-sit="canSit"
              @sit="buying = $event"
            />

            <!-- On a phone your moves stay at the bottom of the screen while you play (main.css lifts what floats there). -->
            <LotterySurface
              class="mt-6 p-4 sm:p-6"
              :class="{
                'poker-bar max-lg:sticky max-lg:bottom-[calc(var(--app-dock)+0.75rem)] max-lg:z-30':
                  playing && !mustSignIn,
              }"
            >
              <ol v-if="view.status === 'over'" class="space-y-1 text-center" data-testid="poker-places">
                <li v-for="(place, i) in places" :key="place" :class="i ? 'text-muted' : 'text-lucky text-xl'">
                  {{ place }}
                </li>
                <li v-if="!view.paid" class="pt-2 text-sm text-muted">{{ t('poker.paying') }}</li>
              </ol>
              <div v-else-if="mustSignIn" class="flex flex-col items-center gap-2 text-center">
                <UButton :label="t('poker.signIn')" icon="i-lucide-pen-line" size="lg" @click="poker.signIn()" />
                <p class="text-sm text-muted">{{ t('poker.signInHint') }}</p>
              </div>
              <PokerActions v-else-if="playing" :view="view" @act="poker.act($event)" />
              <p v-else-if="!wallet" class="text-center text-sm text-muted">{{ t('poker.connect') }}</p>
              <p v-else-if="seat === null && !selling" class="text-center text-sm text-muted">
                {{ t('poker.buy.closed') }}
              </p>
              <p v-else-if="seat === null" class="text-center text-sm text-muted">{{ t('poker.waiting') }}</p>

              <div v-if="view.status !== 'over'" class="mt-3 flex flex-wrap justify-center gap-2 empty:hidden">
                <UButton
                  v-if="seat !== null && selling && !poker.paused.value"
                  :label="t('poker.moreChips')"
                  icon="i-lucide-coins"
                  color="neutral"
                  variant="soft"
                  size="sm"
                  :disabled="busy"
                  @click="buying = seat"
                />
                <UButton
                  v-if="seat !== null && view.status === 'open'"
                  :label="t('poker.leave')"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :disabled="busy"
                  @click="poker.leave()"
                />
                <UButton
                  v-if="view.status === 'open' && view.creator === wallet && !view.seats.some(Boolean)"
                  :label="t('poker.cancel')"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :disabled="busy"
                  @click="cancelTable"
                />
              </div>
            </LotterySurface>
            <p class="mx-auto mt-5 max-w-xl text-center text-xs text-pretty text-muted">{{ t('poker.rules') }}</p>

            <PokerBuyModal
              v-model:open="buyOpen"
              :terms="view.terms"
              :fee-bps="game?.feeBps ?? 0"
              :busy="busy"
              @submit="buyChips"
            />
          </template>
          <LotterySurface v-else class="p-10 text-center text-muted" data-testid="poker-missing">
            {{ status !== 'live' ? t('poker.offline') : view === undefined ? t('poker.loading') : t('poker.gone') }}
          </LotterySurface>
        </div>

        <PokerChat
          class="order-2 lg:order-1"
          :lines="chat"
          :signed-in="signedIn"
          :seated="!!mine"
          :connected="!!wallet"
          :me="wallet ?? null"
          @say="(channel, text) => poker.say(channel, text)"
          @sign-in="poker.signIn()"
        />
        <div class="order-3 flex flex-col gap-6 self-start">
          <PokerLobby
            :tables="tables"
            :current="id"
            :can-open="!!wallet && !!game && !poker.paused.value"
            @open="opening = true"
          />
          <PokerHands v-if="view" :hands="hands" :me="wallet ?? null" />
        </div>
      </div>

      <!-- No table: the list, and how it works. -->
      <div v-else class="rise mx-auto mt-8 max-w-xl" style="--rise: 3">
        <PokerLobby
          :tables="tables"
          :current="null"
          :can-open="!!wallet && !!game && !poker.paused.value"
          @open="opening = true"
        />
        <p v-if="!wallet" class="mt-4 text-center text-sm text-muted">{{ t('poker.connect') }}</p>
        <p class="mt-5 text-center text-xs text-pretty text-muted">{{ t('poker.rules') }}</p>
      </div>

      <PokerOpenModal
        v-if="game"
        v-model:open="opening"
        :min-buy-in="game.ticketPrice"
        :fee-bps="game.feeBps"
        :busy="busy"
        @submit="openTable"
      />

      <template #fallback>
        <USkeleton class="mt-6 h-[28rem] rounded-3xl" aria-busy="true" />
      </template>
    </ClientOnly>
  </UContainer>
</template>

<style scoped>
/* The table arrives like the play page's panels. */
.enter {
  animation: enter 0.6s var(--ease-out-expo) both;
}

@keyframes enter {
  from {
    opacity: 0;
    transform: translateY(1rem) scale(0.98);
  }
}
</style>
