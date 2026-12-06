<script setup lang="ts">
import { isAddress } from '@solana/kit';

import type { NewBaccaratTable } from '~/composables/useBaccarat';
import { type BaccaratInvite, hasHandsLeft, sellsSeat } from '~/utils/baccarat';
import type { Who } from '~/utils/profile';

/**
 * Baccarat, live: `/baccarat` is the room, its floor of tables seen from
 * above between the room's chat and who is in it; `/baccarat/<address>` is a
 * table, between its own chat and the people, the other tables and the
 * hands it played. Anyone watches; a wallet pays the entry to sit on Player
 * or Banker, and a table's creator sets its terms. The cards and the money
 * are the program's: the page only shows them.
 */
const { t } = useI18n();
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
      amount: formatSol(BigInt(invite.entry)),
    }),
    icon: 'i-lucide-mail',
    duration: 20_000,
    actions: [{ label: t('baccarat.invite.go'), onClick: () => void navigateTo(localePath(`/baccarat/${invite.id}`)) }],
  });
});
onBeforeUnmount(stopInvites);
</script>

<template>
  <UContainer class="py-8 sm:py-12">
    <header data-og-text class="flex flex-col items-center text-center">
      <LandingSectionTag class="rise" style="--rise: 0" :label="t('baccarat.tag')" />
      <h1 class="rise mt-5 text-4xl font-light tracking-tight sm:text-6xl" style="--rise: 1">
        <span class="text-lucky inline-block pb-1">{{ t('games.baccarat.name') }}</span>
      </h1>
      <p v-if="!id" class="rise mt-3 max-w-xl text-pretty text-muted" style="--rise: 2">{{ description }}</p>
      <UButton
        v-if="!id"
        :to="localePath(infoPath('baccarat'))"
        :label="t('home.howItWorks')"
        color="neutral"
        variant="link"
        trailing-icon="i-lucide-arrow-right"
        class="rise mt-1 rtl:[&_svg]:rotate-180"
        style="--rise: 3"
      />
    </header>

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
      <div class="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)_minmax(0,19rem)]">
        <!-- The centre: a table, or the floor. -->
        <div class="order-1 min-w-0 lg:order-2">
          <template v-if="id">
            <div class="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2">
              <UButton
                :to="localePath('/baccarat')"
                :label="t('baccarat.back')"
                icon="i-lucide-arrow-left"
                color="neutral"
                variant="ghost"
                size="sm"
                class="rtl:[&_svg]:rotate-180"
              />
              <p v-if="view" class="flex-1 text-xs text-muted">{{ t('baccarat.by', { name: name(view.creator) }) }}</p>
              <ShareButton size="sm" />
              <WalletNotifyButton />
            </div>

            <template v-if="view">
              <BaccaratTable
                class="enter"
                :view="view"
                :me="wallet ?? null"
                :can-join="canPlay && side === null"
                :busy="busy"
                @join="baccarat.join(view, $event)"
                @deal="baccarat.deal()"
              />

              <!-- On a phone, a seat to take or a table to start stays at the bottom of the screen (main.css lifts what floats there). -->
              <LotterySurface
                class="mt-6 p-4 sm:p-6"
                :class="{ 'buy-bar max-lg:sticky max-lg:bottom-3 max-lg:z-30': sides.length || startable }"
              >
                <div class="flex flex-wrap items-center justify-center gap-2">
                  <UButton
                    v-for="at in sides"
                    :key="at"
                    :label="
                      t('baccarat.joinSide', {
                        side: t(at ? 'baccarat.banker' : 'baccarat.player'),
                        amount: formatSol(BigInt(view.entry)),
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

        <!-- The table's chat, or the room's. -->
        <PokerChat
          class="order-2 lg:order-1 lg:self-start"
          :lines="chat"
          :signed-in="signedIn"
          :seated="side !== null || isCreator"
          :connected="!!wallet"
          :me="wallet ?? null"
          :single="!id"
          @say="(channel, text) => baccarat.say(channel, text)"
          @sign-in="baccarat.signIn()"
        />

        <div class="order-3 flex flex-col gap-6 self-start">
          <BaccaratPeople
            :people="people"
            :me="wallet ?? null"
            :signed-in="signedIn"
            :connected="!!wallet"
            :can-invite="canInvite"
            @invite="baccarat.invite($event.a)"
            @sign-in="baccarat.signIn()"
          />
          <template v-if="id">
            <BaccaratRoad v-if="view" :hands="hands" />
            <BaccaratFloor :tables="tables" :current="id" :can-open="canOpen" compact @open="opening = true" />
          </template>
        </div>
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
