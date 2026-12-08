<script setup lang="ts">
import { tableSplit } from '@solucky/client';
import { isAddress } from '@solana/kit';

import type { NewBaccaratTable } from '~/composables/useBaccarat';
import { type BaccaratInvite, hasHandsLeft, sellsSeat } from '~/utils/baccarat';
import type { Who } from '~/utils/profile';

/**
 * Baccarat, live: `/baccarat` is the room, its floor of tables seen from
 * above; `/baccarat/<address>` is a table on the stage, with what to do under
 * it and the hands it played. Beside either, one panel: the chat, who is in
 * the room and, from a table, the other tables. Anyone watches; a wallet pays
 * the entry to sit on Player or Banker, and a table's creator sets its terms.
 * The cards and the money are the program's: the page only shows them.
 */
const { t } = useI18n();
const chipsText = useChipsText();
const route = useRoute();
const localePath = useLocalePath();
const toast = useToast();
const title = computed(() => `${t('games.baccarat.name')} · S☉Lucky`);
const description = computed(() => t('games.baccarat.description'));
const id = computed(() => {
  const param = String(route.params.table ?? '');
  return isAddress(param) ? param : null;
});
// A table closes an hour after its last hand: only the room is worth indexing.
useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description,
  robots: () => (id.value ? 'noindex' : undefined),
});
const baccarat = useBaccarat(id);
const { view, tables, people, chat, hands, game, busy, wallet, side, isCreator, signedIn, status } = baccarat;

const opening = ref(false);
const canPlay = computed(() => !!wallet.value && !baccarat.paused.value);
const canOpen = computed(() => canPlay.value && !!game.value);
/** The sides with a seat for you: none once you sit, unless the next hand's seats are on sale. */
const sides = computed(() => {
  const table = view.value;
  if (!table || !canPlay.value || (table.status === 'open' && side.value !== null)) return [];
  return ([0, 1] as const).filter((at) => sellsSeat(table, at));
});
const startable = computed(
  () => view.value?.status === 'open' && isCreator.value && view.value.seats.every((seats) => seats.some(Boolean)),
);
/** The creator ends a table between hands; one that played its last hand closes by itself. */
const endable = computed(
  () =>
    !!view.value &&
    isCreator.value &&
    (view.value.status === 'open' || (view.value.status === 'dealt' && hasHandsLeft(view.value))),
);
const canInvite = computed(
  () =>
    !!view.value &&
    signedIn.value &&
    (isCreator.value || side.value !== null) &&
    [0, 1].some((at) => sellsSeat(view.value!, at as 0 | 1)),
);

const split = computed(() => {
  if (!view.value) return null;
  const { prize, royalty, fee } = tableSplit(10_000n, view.value.feeBps);
  return t('baccarat.split', { prize: Number(prize) / 100, royalty: Number(royalty) / 100, fee: Number(fee) / 100 });
});

/** The panel beside the stage, and the chat lines that came while it showed something else. */
const panel = ref<'chat' | 'people' | 'tables'>('chat');
const unread = ref(0);
watch(
  () => chat.value.at(-1),
  (line) => {
    if (line && panel.value !== 'chat' && line.who.a !== wallet.value) unread.value++;
  },
);
watch(panel, (now) => now === 'chat' && (unread.value = 0));
// The room has no other tables to list.
watch(id, (table) => !table && panel.value === 'tables' && (panel.value = 'chat'));
const panels = computed(() => [
  { value: 'chat', label: t('poker.chat.title'), icon: 'i-lucide-messages-square', badge: unread.value || undefined },
  {
    value: 'people',
    label: t('baccarat.people.title'),
    icon: 'i-lucide-users',
    badge: people.value.length || undefined,
  },
  ...(id.value
    ? [
        {
          value: 'tables',
          label: t('baccarat.floor.title'),
          icon: 'i-lucide-layout-grid',
          badge: tables.value?.length || undefined,
        },
      ]
    : []),
]);
const aside = useTemplateRef<HTMLElement>('aside');
/** Who to invite is in the panel: show it, and on a phone scroll down to it. */
function toInvite() {
  panel.value = 'people';
  if (!matchMedia('(min-width: 64rem)').matches) aside.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function openTable(terms: NewBaccaratTable) {
  const table = await baccarat.open(terms);
  if (!table) return;
  opening.value = false;
  await navigateTo(localePath(`/baccarat/${table}`));
}

async function endTable() {
  if (await baccarat.cancel()) await navigateTo(localePath('/baccarat'));
}

const name = (who: Who) => nameOf(who.name, who.a);
const stopInvites = baccarat.onInvite((invite: BaccaratInvite) => {
  if (invite.id === id.value) return;
  toast.add({
    title: t('baccarat.invite.title', { name: name(invite.from) }),
    description: t('baccarat.invite.terms', {
      player: invite.sides[0],
      banker: invite.sides[1],
      amount: chipsText(BigInt(invite.entry)),
    }),
    icon: 'i-lucide-mail',
    duration: 20_000,
    actions: [{ label: t('baccarat.invite.go'), onClick: () => void navigateTo(localePath(`/baccarat/${invite.id}`)) }],
  });
});
onBeforeUnmount(stopInvites);
</script>

<template>
  <UContainer class="py-6 sm:py-10">
    <header v-if="!id" data-og-text class="flex flex-col items-center text-center">
      <LandingSectionTag class="rise" style="--rise: 0" :label="t('baccarat.tag')" />
      <h1 class="rise mt-5 text-4xl font-light tracking-tight sm:text-6xl" style="--rise: 1">
        <span class="text-lucky inline-block pb-1">{{ t('games.baccarat.name') }}</span>
      </h1>
      <p class="rise mt-3 max-w-xl text-pretty text-muted" style="--rise: 2">{{ description }}</p>
      <UButton
        :to="localePath(infoPath('baccarat'))"
        :label="t('home.howItWorks')"
        color="neutral"
        variant="link"
        trailing-icon="i-lucide-arrow-right"
        class="rise mt-1 rtl:[&_svg]:rotate-180"
        style="--rise: 3"
      />
    </header>

    <!-- A table: a slim bar, so the table is the first thing on screen. -->
    <div v-else class="flex flex-wrap items-center gap-x-3 gap-y-2">
      <UButton
        :to="localePath('/baccarat')"
        :label="t('baccarat.back')"
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="ghost"
        size="sm"
        class="rtl:[&_svg]:rotate-180"
      />
      <h1 class="flex min-w-0 flex-1 items-baseline gap-2">
        <span class="text-lucky text-xl font-light">{{ t('games.baccarat.name') }}</span>
        <ClientOnly>
          <span v-if="view" class="truncate text-xs text-muted">{{
            t('baccarat.by', { name: name(view.creator) })
          }}</span>
        </ClientOnly>
      </h1>
      <ShareButton size="sm" />
      <WalletNotifyButton />
    </div>

    <div class="mx-auto mt-6 max-w-xl space-y-3 empty:hidden">
      <UAlert
        v-if="baccarat.error.value"
        :title="baccarat.error.value"
        color="error"
        variant="subtle"
        icon="i-lucide-cloud-off"
      />
      <UAlert v-else-if="baccarat.notSetUp.value" :title="t('baccarat.notSetUp')" color="warning" variant="subtle" />
      <UAlert v-else-if="baccarat.paused.value" :title="t('baccarat.paused')" color="warning" variant="subtle" />
    </div>

    <ClientOnly>
      <div
        class="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] xl:gap-8"
        :class="id ? 'mt-4' : 'mt-8'"
      >
        <!-- The stage: a table, or the floor. -->
        <div class="min-w-0">
          <template v-if="id">
            <template v-if="view">
              <BaccaratTable
                class="enter"
                :view="view"
                :me="wallet ?? null"
                :joinable="sides"
                :busy="busy"
                @join="baccarat.join(view, $event)"
                @deal="baccarat.deal()"
              />

              <!-- On a phone, a seat of this hand or a table to start stays at the bottom of the screen (main.css lifts what floats there); after a deal it waits under the felt, off the cards. -->
              <LotterySurface
                class="mt-5 p-4 sm:p-5"
                :class="{
                  'buy-bar max-lg:sticky max-lg:bottom-[calc(var(--app-dock)+0.75rem)] max-lg:z-30':
                    (view.status === 'open' && sides.length) || startable,
                }"
              >
                <div class="flex flex-wrap items-center justify-center gap-2 empty:hidden">
                  <UButton
                    v-for="at in sides"
                    :key="at"
                    :label="
                      t('baccarat.joinSide', {
                        side: t(at ? 'baccarat.banker' : 'baccarat.player'),
                        amount: chipsText(BigInt(view.entry)),
                      })
                    "
                    icon="i-lucide-armchair"
                    size="lg"
                    :loading="busy"
                    :disabled="busy"
                    :data-testid="`baccarat-join-${at}`"
                    @click="baccarat.join(view, at)"
                  />
                  <UButton
                    v-if="startable"
                    :label="t('baccarat.start')"
                    icon="i-lucide-layers"
                    size="lg"
                    color="neutral"
                    :disabled="busy"
                    data-testid="baccarat-start"
                    @click="baccarat.start()"
                  />
                </div>
                <p v-if="!wallet" class="text-center text-sm text-muted">{{ t('baccarat.connect') }}</p>
                <p v-else-if="view.status === 'dealt' && !hasHandsLeft(view)" class="text-center text-sm text-muted">
                  {{ t('baccarat.over') }}
                </p>
                <p v-else-if="view.status === 'dealt' && sides.length" class="mt-2 text-center text-sm text-muted">
                  {{ t('baccarat.nextHand') }}
                </p>
                <p
                  v-else-if="view.status === 'open' && isCreator && !startable"
                  class="mt-2 text-center text-sm text-muted"
                >
                  {{ t('baccarat.startHint') }}
                </p>
                <div class="mt-3 flex flex-wrap justify-center gap-2 empty:hidden">
                  <UButton
                    v-if="canInvite"
                    :label="t('baccarat.people.invite')"
                    icon="i-lucide-send"
                    color="neutral"
                    variant="soft"
                    size="sm"
                    @click="toInvite"
                  />
                  <UButton
                    v-if="view.status === 'open' && side !== null"
                    :label="t('baccarat.leave')"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    :disabled="busy"
                    @click="baccarat.leave()"
                  />
                  <UButton
                    v-if="endable"
                    :label="t('baccarat.cancel')"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    :disabled="busy"
                    data-testid="baccarat-end"
                    @click="endTable"
                  />
                </div>
              </LotterySurface>

              <BaccaratRoad class="mt-6" :hands="hands" />
              <p class="mx-auto mt-4 max-w-xl text-center text-xs text-pretty text-muted">{{ split }}</p>
            </template>
            <LotterySurface v-else class="p-10 text-center text-muted" data-testid="baccarat-missing">
              {{
                status !== 'live'
                  ? t('baccarat.offline')
                  : view === undefined
                    ? t('baccarat.loading')
                    : t('baccarat.gone')
              }}
            </LotterySurface>
          </template>

          <template v-else>
            <BaccaratFloor :tables="tables" :current="null" :can-open="canOpen" @open="opening = true" />
            <p v-if="!wallet" class="mt-4 text-center text-sm text-muted">{{ t('baccarat.connect') }}</p>
            <p class="mx-auto mt-5 max-w-xl text-center text-xs text-pretty text-muted">{{ t('baccarat.rules') }}</p>
          </template>
        </div>

        <!-- Beside the stage: the chat, the people, the other tables. -->
        <aside ref="aside" class="flex min-w-0 scroll-mt-20 flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
          <UTabs v-model="panel" :items="panels" :content="false" variant="pill" size="sm" color="neutral" />
          <PokerChat
            v-show="panel === 'chat'"
            :class="id ? 'lg:h-[min(40rem,calc(100dvh-10rem))]' : 'lg:h-[28rem]'"
            :lines="chat"
            :signed-in="signedIn"
            :seated="side !== null || isCreator"
            :connected="!!wallet"
            :me="wallet ?? null"
            :single="!id"
            @say="(channel, text) => baccarat.say(channel, text)"
            @sign-in="baccarat.signIn()"
          />
          <BaccaratPeople
            v-show="panel === 'people'"
            :people="people"
            :me="wallet ?? null"
            :signed-in="signedIn"
            :connected="!!wallet"
            :can-invite="canInvite"
            @invite="baccarat.invite($event.a)"
            @sign-in="baccarat.signIn()"
          />
          <BaccaratFloor
            v-if="id"
            v-show="panel === 'tables'"
            :tables="tables"
            :current="id"
            :can-open="canOpen"
            compact
            @open="opening = true"
          />
        </aside>
      </div>

      <BaccaratOpenModal
        v-if="game"
        v-model:open="opening"
        :min-entry="game.ticketPrice"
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
