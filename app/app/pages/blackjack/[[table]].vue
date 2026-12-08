<script setup lang="ts">
import { isAddress } from '@solana/kit';
import { potSplit } from '@solucky/client';

import { BLACKJACK_CREATOR_BPS, type BlackjackView, sideOfSeat, TURN_SECONDS } from '~/utils/blackjack';
import type { Who } from '~/utils/profile';

/**
 * Blackjack: tables of two sides, live, for SOL. `/blackjack` is the room:
 * its floor of tables as they are played, between the room's chat and who is
 * in it. `/blackjack/<address>` is a table, between its own chat and the
 * same people and tables. Anyone watches; a wallet pays the entry to sit,
 * opens a table, or challenges a player in the room to one.
 */
const { t } = useI18n();
const chipsText = useChipsText();
const route = useRoute();
const localePath = useLocalePath();
const toast = useToast();
const sound = useSound();
const title = computed(() => `${t('games.blackjack.name')} · S☉Lucky`);
const description = computed(() => t('games.blackjack.description'));
const id = computed(() => {
  const param = String(route.params.table ?? '');
  return isAddress(param) ? param : null;
});
// A table is there for an hour or so: only the room is worth indexing.
useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description,
  robots: () => (id.value ? 'noindex' : undefined),
});
const blackjack = useBlackjack(id);
const { view, tables, people, chat, game, busy, wallet, seat, mustSignIn, signedIn, status } = blackjack;

const canOpen = computed(() => !!wallet.value && !!game.value && !blackjack.paused.value);
const opening = ref(false);
/** The player the table being opened is for, and the one to invite once you sit at it. */
const rival = ref<Who | null>(null);
const toInvite = useState<Who[]>('blackjack:invite', () => []);

const mine = computed(() => (view.value && view.value.you !== null ? view.value.seats[view.value.you] : null));
const myTurn = computed(() => !!view.value && view.value.turn !== null && view.value.turn === view.value.you);
const open = computed(() => view.value?.status === 'open');
const canSit = computed(() => !!open.value && !!wallet.value && seat.value === null && !blackjack.paused.value);
const hasFreeSeat = computed(() => !!open.value && view.value!.seats.some((s) => !s));

function openFor(who: Who | null, like?: BlackjackView) {
  rival.value = who;
  rematchOf.value = like ?? null;
  opening.value = true;
}
/** The table a rematch repeats. */
const rematchOf = shallowRef<BlackjackView | null>(null);

async function openTable(table: NewBlackjackTable) {
  const address = await blackjack.open(table);
  if (!address) return;
  opening.value = false;
  // A challenge invites the challenged; a rematch, everyone else who sat at the last table.
  const others = (rematchOf.value?.seats ?? []).flatMap((s) =>
    s && s.a !== wallet.value ? [s.who ?? { ...s, name: null, cc: null, av: null }] : [],
  );
  toInvite.value = rival.value ? [rival.value] : others;
  await navigateTo(localePath(`/blackjack/${address}`));
}

function invite(who: Who) {
  blackjack.invite(who.a);
  toast.add({
    title: t('blackjack.invite.sent', { name: nameOf(who.name, who.a) }),
    icon: 'i-lucide-send',
    color: 'neutral',
  });
}
// They are invited once the table knows you sit at it.
watch(
  () => view.value?.you ?? null,
  (you) => {
    if (you === null) return;
    toInvite.value.forEach(invite);
    toInvite.value = [];
  },
);

async function cancelTable() {
  if (await blackjack.cancel()) await navigateTo(localePath('/blackjack'));
}

const sol = (chips: bigint | string) => chipsText(BigInt(chips));
const versus = (terms: BlackjackView['terms']) => t('blackjack.versus', { a: terms.sides[0], b: terms.sides[1] });
const facts = computed(() => {
  const table = view.value;
  if (!table) return [];
  return [
    versus(table.terms),
    t('blackjack.entry', { sol: sol(table.terms.entry) }),
    t('blackjack.firstTo', { n: table.terms.target }),
    table.hand ? t('blackjack.hand', { n: table.hand }) : null,
  ].filter((fact): fact is string => !!fact);
});
/** What each winner of the table on screen is paid. */
const payout = computed(() => {
  const table = view.value;
  if (!table || table.winner === null) return null;
  const pot = BigInt(table.terms.entry) * BigInt(table.seats.length);
  return potSplit(pot, table.terms.feeBps, table.terms.sides[table.winner]).payout;
});
const split = computed(() =>
  game.value
    ? t('blackjack.split', {
        winners: 100 - (game.value.feeBps + BLACKJACK_CREATOR_BPS) / 100,
        creator: BLACKJACK_CREATOR_BPS / 100,
        house: game.value.feeBps / 100,
      })
    : '',
);

const ui = { root: 'table-toast' };
// An invitation: a toast that leads to the table.
const stopInvites = blackjack.onInvite((invite) => {
  sound.play('turn');
  toast.add({
    title: t('blackjack.invite.toast', {
      name: nameOf(invite.from.name, invite.from.a),
      format: versus(invite.terms),
      sol: sol(invite.terms.entry),
    }),
    icon: 'i-lucide-swords',
    duration: 20_000,
    ui,
    actions: [{ label: t('blackjack.invite.join'), to: localePath(`/blackjack/${invite.id}`) }],
  });
});
onBeforeUnmount(stopInvites);

// The table's news and sounds, read off what changed on it.
watch(view, (now, before) => {
  if (!now || !before || now.id !== before.id) return;
  const cards = (table: BlackjackView) => table.seats.reduce((sum, s) => sum + (s?.cards.length ?? 0), 0);
  const busts = (table: BlackjackView) => table.seats.filter((s) => s?.bust).length;
  if (now.hand !== before.hand || cards(now) > cards(before)) sound.play('card');
  if (busts(now) > busts(before) && now.hand === before.hand) sound.play('bust');
  // The hand ended: the hidden cards turn, and your side hears how it went.
  if (now.turn === null && before.turn !== null) {
    sound.play('flip');
    if (now.you !== null && now.last?.side === sideOfSeat(now.you, now.terms.sides)) sound.play('win');
  }
  now.seats.forEach((s, i) => {
    const was = before.seats[i];
    if (s && !was && s.a !== wallet.value)
      toast.add({
        title: t('blackjack.news.sat', { name: nameOf(s.who?.name, s.a) }),
        icon: 'i-lucide-armchair',
        color: 'neutral',
        ui,
      });
    else if (!s && was && was.a !== wallet.value)
      toast.add({
        title: t('blackjack.news.left', { name: nameOf(was.who?.name, was.a) }),
        icon: 'i-lucide-log-out',
        color: 'neutral',
        ui,
      });
  });
  if (now.paid && !before.paid && now.you !== null && now.winner === sideOfSeat(now.you, now.terms.sides)) {
    sound.play('pot');
    toast.add({
      title: t('blackjack.news.youWon', { sol: sol(payout.value ?? 0n) }),
      icon: 'i-lucide-trophy',
      color: 'success',
      duration: 12_000,
      ui: { root: 'table-toast table-toast-win' },
    });
    void useWallet().refreshBalance();
  }
});

// Your move: a bell, a buzz in the hand, and a toast if you are looking elsewhere.
watch(myTurn, (yours) => {
  if (!yours) return;
  sound.play('turn');
  navigator.vibrate?.(60);
  if (document.visibilityState !== 'visible')
    toast.add({ title: t('blackjack.news.yourTurn'), icon: 'i-lucide-hand', ui });
});

// H hits and S stands, while it is your move and you are not typing.
function onKey(event: KeyboardEvent) {
  if (!myTurn.value || event.metaKey || event.ctrlKey || event.altKey) return;
  if ((event.target as HTMLElement).closest('input, textarea, [contenteditable]')) return;
  const key = event.key.toLowerCase();
  if (key === 'h') blackjack.hit();
  else if (key === 's') blackjack.stand();
}
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>

<template>
  <UContainer class="py-6 sm:py-10">
    <header v-if="!id" data-og-text class="flex flex-col items-center text-center">
      <LandingSectionTag class="rise" style="--rise: 0" :label="t('blackjack.tag')" />
      <h1 class="rise mt-5 text-4xl font-light tracking-tight sm:text-6xl" style="--rise: 1">
        <span class="text-lucky inline-block pb-1">{{ t('games.blackjack.name') }}</span>
      </h1>
      <p class="rise mt-3 max-w-xl text-pretty text-muted" style="--rise: 2">{{ t('blackjack.intro') }}</p>
      <UButton
        :to="localePath(infoPath('blackjack'))"
        :label="t('home.howItWorks')"
        color="neutral"
        variant="link"
        trailing-icon="i-lucide-arrow-right"
        class="rise mt-1 rtl:[&_svg]:rotate-180"
        style="--rise: 3"
      />
    </header>

    <div class="mt-2 mb-6 space-y-3 empty:hidden">
      <UAlert
        v-if="blackjack.error.value"
        :title="blackjack.error.value"
        color="error"
        variant="subtle"
        icon="i-lucide-cloud-off"
      />
      <UAlert v-else-if="blackjack.notSetUp.value" :title="t('blackjack.notSetUp')" color="warning" variant="subtle" />
      <UAlert v-else-if="blackjack.paused.value" :title="t('blackjack.paused')" color="warning" variant="subtle" />
    </div>

    <ClientOnly>
      <!-- The chat, then the floor or a table, then who is here and the tables. -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)_minmax(0,19rem)]">
        <div class="order-1 min-w-0 lg:order-2">
          <template v-if="id">
            <div class="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <UButton
                :to="localePath('/blackjack')"
                :label="t('blackjack.back')"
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
              <BlackjackTable
                class="enter px-3 py-12 sm:px-10"
                :view="view"
                :clock="blackjack.clock.value"
                :can-sit="canSit && !busy"
                @sit="blackjack.join(view, $event)"
              />

              <!-- On a phone your moves stay at the bottom of the screen while you play (main.css lifts what floats there). -->
              <LotterySurface
                class="mt-6 p-4 sm:p-6"
                :class="{
                  'buy-bar max-lg:sticky max-lg:bottom-[calc(var(--app-dock)+0.75rem)] max-lg:z-30':
                    view.status === 'playing' && mine,
                }"
              >
                <div v-if="view.status === 'over'" class="space-y-1 text-center" data-testid="blackjack-result">
                  <p class="text-lucky text-xl">
                    {{ t('blackjack.over', { side: t(view.winner === 0 ? 'blackjack.sideA' : 'blackjack.sideB') }) }}
                  </p>
                  <p class="text-sm text-muted">
                    {{ view.paid ? t('blackjack.paid', { sol: sol(payout ?? 0n) }) : t('blackjack.paying') }}
                  </p>
                  <div class="flex justify-center gap-2 pt-3">
                    <UButton
                      v-if="seat !== null && canOpen"
                      :label="t('blackjack.rematch')"
                      icon="i-lucide-rotate-ccw"
                      @click="openFor(null, view)"
                    />
                    <UButton
                      :to="localePath('/blackjack')"
                      :label="t('blackjack.back')"
                      color="neutral"
                      variant="soft"
                    />
                  </div>
                </div>
                <div v-else-if="mustSignIn" class="flex flex-col items-center gap-2 text-center">
                  <UButton
                    :label="t('blackjack.signIn')"
                    icon="i-lucide-pen-line"
                    size="lg"
                    @click="blackjack.signIn()"
                  />
                  <p class="text-sm text-muted">{{ t('blackjack.signInHint') }}</p>
                </div>
                <div v-else-if="view.status === 'playing' && mine" class="grid grid-cols-2 gap-3">
                  <UButton
                    :label="t('blackjack.hit')"
                    icon="i-lucide-plus"
                    size="xl"
                    block
                    :disabled="!myTurn"
                    @click="blackjack.hit()"
                  />
                  <UButton
                    :label="t('blackjack.stand')"
                    icon="i-lucide-hand"
                    size="xl"
                    color="neutral"
                    block
                    :disabled="!myTurn"
                    @click="blackjack.stand()"
                  />
                </div>
                <p v-else-if="!wallet" class="text-center text-sm text-muted">{{ t('blackjack.connect') }}</p>
                <p v-else-if="seat === null" class="text-center text-sm text-muted">
                  {{ hasFreeSeat ? t('blackjack.pickSeat') : t('blackjack.watching') }}
                </p>
                <p v-else class="text-center text-sm text-muted">
                  {{ t('blackjack.waiting', { n: view.seats.filter(Boolean).length, seats: view.seats.length }) }}
                </p>

                <div v-if="open" class="mt-3 flex flex-wrap justify-center gap-2 empty:hidden">
                  <UButton
                    v-if="seat !== null"
                    :label="t('blackjack.leave')"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    :disabled="busy"
                    @click="blackjack.leave()"
                  />
                  <UButton
                    v-if="view.creator.a === wallet && !view.seats.some(Boolean)"
                    :label="t('blackjack.cancel')"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    :disabled="busy"
                    @click="cancelTable"
                  />
                </div>
              </LotterySurface>
            </template>
            <LotterySurface v-else class="p-10 text-center text-muted" data-testid="blackjack-missing">
              {{
                status !== 'live'
                  ? t('blackjack.offline')
                  : view === undefined
                    ? t('blackjack.loading')
                    : t('blackjack.gone')
              }}
            </LotterySurface>
          </template>
          <BlackjackFloor
            v-else
            class="rise"
            style="--rise: 3"
            :tables="tables"
            :can-open="canOpen"
            @open="openFor(null)"
          />

          <p class="mx-auto mt-5 max-w-xl text-center text-xs text-pretty text-muted">
            {{ t('blackjack.rules', { s: TURN_SECONDS }) }} {{ split }}
          </p>
          <p v-if="!wallet && !id" class="mt-3 text-center text-sm text-muted">{{ t('blackjack.connect') }}</p>
        </div>

        <PokerChat
          class="order-2 lg:order-1 lg:self-start"
          :lines="chat"
          :signed-in="signedIn"
          :seated="!!mine"
          :connected="!!wallet"
          :me="wallet ?? null"
          @say="(channel, text) => blackjack.say(channel, text)"
          @sign-in="blackjack.signIn()"
        />
        <div class="order-3 flex flex-col gap-6 self-start">
          <BlackjackPeople
            :people="people"
            :me="wallet ?? null"
            :signed-in="signedIn"
            :connected="!!wallet"
            :inviting="hasFreeSeat && !!mine"
            :can-open="canOpen && seat === null"
            @invite="invite"
            @challenge="openFor($event)"
            @sign-in="blackjack.signIn()"
          />
          <BlackjackLobby :tables="tables" :current="id" :can-open="canOpen" @open="openFor(null)" />
        </div>
      </div>

      <BlackjackOpenModal
        v-if="game"
        v-model:open="opening"
        :min-entry="game.ticketPrice"
        :fee-bps="game.feeBps"
        :busy="busy"
        :rival="rival && nameOf(rival.name, rival.a)"
        :like="rematchOf?.terms"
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
