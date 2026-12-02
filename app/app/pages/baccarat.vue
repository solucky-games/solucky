<script setup lang="ts">
import { TableStatus } from '@solucky/client';

/**
 * Baccarat, one player against another: your table on the glass (the hand
 * being dealt, or the last one dealt), then the lobby to open or join one.
 */
const { t } = useI18n();
const title = computed(() => `${t('games.baccarat.name')} · S☉Lucky`);
const description = computed(() => t('games.baccarat.description'));
useSeoMeta({ title, ogTitle: title, description, ogDescription: description });

const baccarat = useBaccarat();
const { game, notSetUp, paused, lobby, mine, error, busy, wallet } = baccarat;
/** Your hand: the one being dealt, else the last one dealt (a table closes an hour after its deal). */
const current = computed(
  () =>
    mine.value.find((table) => table.data.status === TableStatus.Joined) ??
    mine.value.find((table) => table.data.status === TableStatus.Dealt) ??
    null,
);
const waiting = computed(() => mine.value.filter((table) => table.data.status === TableStatus.Open));
</script>

<template>
  <UContainer class="space-y-6 py-8 sm:py-12">
    <header class="flex flex-col items-center text-center">
      <LandingSectionTag class="rise" style="--rise: 0" :label="t('baccarat.tag')" />
      <h1 class="rise mt-5 text-4xl font-light tracking-tight sm:text-6xl" style="--rise: 1">
        <span class="text-lucky inline-block pb-1">{{ t('games.baccarat.name') }}</span>
      </h1>
      <p class="rise mt-3 max-w-xl text-pretty text-muted" style="--rise: 2">{{ description }}</p>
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
      :title="t('baccarat.notSetUp')"
    />
    <UAlert
      v-else-if="paused"
      color="warning"
      variant="subtle"
      icon="i-lucide-pause"
      class="shadow-(--neu-in-sm)"
      :title="t('baccarat.paused')"
    />

    <BaccaratTable
      v-if="current"
      class="rise mx-auto max-w-4xl"
      style="--rise: 3"
      :table="current"
      :me="wallet"
      :dealable="baccarat.dealable(current.data)"
      :busy="busy"
      @deal="baccarat.deal(current)"
    />

    <BaccaratLobby
      v-if="game"
      class="rise"
      style="--rise: 4"
      :tables="lobby"
      :waiting="waiting"
      :min-stake="game.ticketPrice"
      :fee-bps="game.feeBps"
      :connected="!!wallet"
      :busy="busy"
      :paused="paused"
      @open="baccarat.open"
      @join="baccarat.join"
      @cancel="baccarat.cancel"
    />
    <p v-if="!wallet" class="text-center text-sm text-muted">{{ t('baccarat.connect') }}</p>
  </UContainer>
</template>
