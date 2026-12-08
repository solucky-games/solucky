<script setup lang="ts">
import {
  type Chest,
  chestLamports,
  CHESTS,
  discountOf,
  getPurseSize,
  onSale,
  sellLamports,
  solUsd,
} from '@solucky/client';

import type { ChipView } from '~/utils/chips';

/**
 * The cashier, over nine tenths of the screen: your chips as stacks of 3D
 * chips (chips you can sell, and bonus), the chests on sale with what each
 * holds and costs in dollars and in SOL at Pyth's price, and selling chips
 * back. A glass pane rather than the page's soft UI: it floats over the
 * game. Prices are worked out like the program does (`chestLamports`,
 * `sellLamports`); the program checks them again.
 */
const { t } = useI18n();
const chipsText = useChipsText();
const intl = useIntlLocale();
const { connected } = useWallet();
const chips = useChips();
const { purse, price, chests, priceIssue, live, cashierOpen } = chips;
const { client } = useSolana();

const scroller = ref<HTMLElement | null>(null);
/** No WebGL here: the stacks are drawn flat. */
const flat = ref(false);
const busy = ref<number | 'sell' | null>(null);

/** The chests the cashier sells now: the rare one only while it is on sale. */
const shown = computed(() =>
  CHESTS.filter((chest) => chests.value === null || chest.id < 6 || onSale(chests.value, chest.id)),
);
const balance = computed(() => (purse.value ? purse.value.chips + purse.value.bonus : 0n));
const views = computed<ChipView[]>(() => [
  { key: 'balance', stacks: toChips(balance.value), chest: false },
  ...shown.value.map((chest) => ({
    key: `chest-${chest.id}`,
    stacks: CHEST_MIX[chest.id]!,
    chest: true,
    premium: chest.id === 6,
  })),
]);

const usdPerSol = computed(() => (price.value ? solUsd(price.value) : null));
const usd = (value: number) =>
  new Intl.NumberFormat(intl.value, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
const solOf = (chest: Chest) => (price.value ? formatSol(chestLamports(chest, price.value), 4) : '…');

// The purse's rent, which the first purchase pays (the account holds the chips).
const purseRent = ref<bigint | null>(null);
watch(
  cashierOpen,
  async (open) => {
    if (open && purseRent.value === null)
      purseRent.value = await client.rpc
        .getMinimumBalanceForRentExemption(BigInt(getPurseSize()))
        .send()
        .catch(() => null);
  },
  { immediate: true },
);

async function buy(chest: Chest) {
  busy.value = chest.id;
  try {
    await chips.buy(chest);
  } finally {
    busy.value = null;
  }
}

const toSell = ref<number | null>(null);
const sellable = computed(() => purse.value?.chips ?? 0n);
const selling = computed(() => BigInt(Math.max(0, Math.floor(toSell.value ?? 0))));
const sellPays = computed(() =>
  price.value && selling.value > 0n ? formatSol(sellLamports(selling.value, price.value), 6) : null,
);
const canSell = computed(
  () => connected.value && selling.value > 0n && selling.value <= sellable.value && !priceIssue.value,
);
async function sell() {
  busy.value = 'sell';
  try {
    if (await chips.sell(selling.value)) toSell.value = null;
  } finally {
    busy.value = null;
  }
}

/** Until when this browser plays for the wallet, in the page's language. */
const liveUntil = computed(() =>
  live.value && purse.value
    ? new Intl.DateTimeFormat(intl.value, { dateStyle: 'medium' }).format(new Date(purse.value.expiresAt))
    : null,
);
/** The flat stand-in for a view's 3D chips: a few small stacks of glyphs. */
const flatStacks = (stacks: ChipView['stacks']) =>
  stacks.slice(0, 7).map(([value, count]) => ({ value, chips: Math.min(count, 6) }));
</script>

<template>
  <UModal
    v-model:open="cashierOpen"
    :title="t('cashier.title')"
    :description="t('cashier.description')"
    :ui="{
      content:
        'cashier w-[90vw] max-w-none h-[90dvh] max-h-none sm:max-h-none rounded-[2rem] ring-0 shadow-none bg-transparent divide-y-0 overflow-hidden',
    }"
  >
    <template #content="{ close }">
      <div class="flex h-full flex-col" data-testid="cashier">
        <header class="flex items-start gap-4 px-5 pt-5 pb-3 sm:px-8 sm:pt-7">
          <div class="min-w-0">
            <p class="kicker">{{ t('cashier.kicker') }}</p>
            <h2
              class="mt-1 text-2xl font-light tracking-[0.16em] text-highlighted uppercase sm:text-3xl sm:tracking-[0.24em]"
            >
              {{ t('cashier.title') }}
            </h2>
          </div>
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            class="ms-auto rounded-full"
            :aria-label="t('cashier.close')"
            @click="close"
          />
        </header>

        <div class="relative min-h-0 flex-1">
          <div ref="scroller" class="h-full overflow-y-auto px-5 pb-8 sm:px-8">
            <section class="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
              <!-- Your chips. -->
              <div class="pane p-5 sm:p-6">
                <p class="kicker">{{ t('cashier.yours') }}</p>
                <div
                  data-chip-view="balance"
                  class="mt-2 h-44 sm:h-56"
                  :class="!flat && balance > 0n && 'cursor-pointer'"
                >
                  <div v-if="flat" class="flex h-full items-end justify-center gap-3 pb-4">
                    <span
                      v-for="stack in flatStacks(views[0]!.stacks)"
                      :key="stack.value"
                      class="flex flex-col-reverse"
                    >
                      <ChipsGlyph
                        v-for="i in stack.chips"
                        :key="i"
                        :value="stack.value"
                        class="-mt-[0.7em] size-9 first:mt-0"
                      />
                    </span>
                  </div>
                </div>
                <template v-if="connected">
                  <p class="readout text-center text-4xl leading-none sm:text-5xl" dir="ltr">
                    <ChipsGlyph class="me-1.5" />{{ formatNumber(balance) }}
                  </p>
                  <dl class="mt-4 grid grid-cols-2 gap-3 text-center">
                    <div class="rounded-2xl px-3 py-2.5 shadow-(--neu-in-sm)">
                      <dt class="kicker">{{ t('cashier.chips') }}</dt>
                      <dd class="mt-1 font-mono text-lg text-highlighted tabular-nums">
                        {{ formatNumber(purse?.chips ?? 0n) }}
                      </dd>
                      <dd class="text-xs text-muted">{{ formatChipsUsd(purse?.chips ?? 0n, intl) }}</dd>
                    </div>
                    <div class="rounded-2xl px-3 py-2.5 shadow-(--neu-in-sm)">
                      <dt class="kicker">{{ t('cashier.bonus') }}</dt>
                      <dd class="mt-1 font-mono text-lg text-secondary tabular-nums">
                        {{ formatNumber(purse?.bonus ?? 0n) }}
                      </dd>
                      <dd class="text-xs text-muted">{{ t('cashier.bonusHint') }}</dd>
                    </div>
                  </dl>
                  <p class="mt-3 text-center text-xs text-pretty text-muted">
                    {{ liveUntil ? t('cashier.live', { date: liveUntil }) : t('cashier.notLive') }}
                  </p>
                </template>
                <div v-else class="space-y-3 text-center">
                  <p class="text-sm text-muted">{{ t('cashier.connect') }}</p>
                  <WalletButton />
                </div>
              </div>

              <!-- Selling back. -->
              <form class="pane flex flex-col gap-4 p-5 sm:p-6" data-testid="cashier-sell" @submit.prevent="sell">
                <p class="kicker">{{ t('cashier.sell') }}</p>
                <UFormField
                  :label="t('cashier.sellAmount')"
                  :hint="t('cashier.sellable', { n: formatNumber(sellable) })"
                >
                  <div class="flex gap-2">
                    <UInputNumber
                      v-model="toSell"
                      :min="0"
                      :max="Number(sellable)"
                      :step="100"
                      :format-options="{ maximumFractionDigits: 0 }"
                      class="min-w-0 flex-1"
                      :disabled="!connected"
                    />
                    <UButton
                      :label="t('cashier.all')"
                      color="neutral"
                      variant="soft"
                      :disabled="!connected || sellable === 0n"
                      @click="toSell = Number(sellable)"
                    />
                  </div>
                </UFormField>
                <p class="readout text-center text-2xl" dir="ltr">
                  {{ sellPays === null ? '—' : `◎${sellPays}` }}
                </p>
                <p class="text-xs text-pretty text-muted">{{ t('cashier.sellNote') }}</p>
                <UButton
                  type="submit"
                  block
                  size="lg"
                  color="neutral"
                  :label="selling > 0n ? t('cashier.sellFor', { chips: chipsText(selling) }) : t('cashier.sell')"
                  :loading="busy === 'sell'"
                  :disabled="!canSell || busy !== null"
                  class="mt-auto rounded-2xl"
                />
              </form>
            </section>

            <!-- The chests. -->
            <section class="mt-8">
              <div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                <h3 class="text-lg font-light tracking-[0.16em] text-highlighted uppercase">
                  {{ t('cashier.chests') }}
                </h3>
                <p class="text-xs text-muted" dir="auto">
                  <template v-if="usdPerSol !== null">{{ t('cashier.price', { usd: usd(usdPerSol) }) }}</template>
                  <span v-if="priceIssue" class="ms-2 text-warning">{{ t('cashier.priceIssue') }}</span>
                </p>
              </div>
              <UAlert
                v-if="chests === null && price !== null"
                class="mt-3"
                color="warning"
                variant="subtle"
                icon="i-lucide-construction"
                :title="t('cashier.closed')"
              />
              <ul class="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <li
                  v-for="chest in shown"
                  :key="chest.id"
                  class="pane relative flex flex-col p-4"
                  :class="chest.id === 6 && 'rare'"
                  :data-testid="`chest-${chest.id}`"
                >
                  <UBadge
                    v-if="chest.bonus > 0n"
                    :label="t('cashier.off', { percent: discountOf(chest) })"
                    color="primary"
                    variant="solid"
                    class="absolute end-3 top-3 z-10 rounded-full"
                  />
                  <UBadge
                    v-if="chest.id === 6"
                    :label="t('cashier.rare')"
                    color="secondary"
                    variant="soft"
                    class="absolute start-3 top-3 z-10 rounded-full"
                  />
                  <div :data-chip-view="`chest-${chest.id}`" class="h-36">
                    <div v-if="flat" class="flex h-full items-end justify-center gap-1.5 pb-2">
                      <span
                        v-for="stack in flatStacks(CHEST_MIX[chest.id]!)"
                        :key="stack.value"
                        class="flex flex-col-reverse"
                      >
                        <ChipsGlyph
                          v-for="i in stack.chips"
                          :key="i"
                          :value="stack.value"
                          class="-mt-[0.7em] size-6 first:mt-0"
                        />
                      </span>
                    </div>
                  </div>
                  <p class="readout mt-2 text-center text-2xl" dir="ltr">
                    <ChipsGlyph class="me-1" />{{ formatNumber(chest.chips) }}
                  </p>
                  <p class="mt-1 min-h-4 text-center text-xs text-muted">
                    <template v-if="chest.bonus > 0n">
                      {{ t('cashier.mix', { chips: formatNumber(chest.cash), bonus: formatNumber(chest.bonus) }) }}
                    </template>
                  </p>
                  <p class="mt-3 flex items-baseline justify-center gap-2">
                    <span class="font-mono text-lg text-highlighted">{{ formatChipsUsd(chest.cash, intl) }}</span>
                    <span class="font-mono text-xs text-muted" dir="ltr">◎{{ solOf(chest) }}</span>
                  </p>
                  <UButton
                    v-if="connected"
                    block
                    class="bg-lucky mt-3 rounded-xl font-medium text-white shadow-(--neu-accent) hover:opacity-95 disabled:opacity-50"
                    :label="t('cashier.buy')"
                    :aria-label="t('cashier.buyChest', { chips: chipsText(chest.chips) })"
                    :loading="busy === chest.id"
                    :disabled="busy !== null || !!priceIssue || (chests !== null && !onSale(chests, chest.id))"
                    @click="buy(chest)"
                  />
                </li>
              </ul>
              <ul class="mt-6 space-y-1.5 text-xs text-pretty text-muted">
                <li>{{ t('cashier.notes.value', { usd: formatChipsUsd(100, intl) }) }}</li>
                <li>{{ t('cashier.notes.bonus') }}</li>
                <li v-if="!purse && purseRent !== null">
                  {{ t('cashier.notes.first', { rent: formatSol(purseRent, 4) }) }}
                </li>
              </ul>
            </section>
          </div>
          <LazyChipsScene
            v-if="!flat && cashierOpen"
            class="pointer-events-none absolute inset-0"
            :views="views"
            :scroller="scroller"
            @unsupported="flat = true"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>

<style>
/* The cashier's pane: glass over the game, the one exception to the soft UI (as the music player). */
.cashier {
  background:
    linear-gradient(
      135deg,
      color-mix(in oklab, var(--ui-primary) 14%, transparent),
      transparent 45%,
      color-mix(in oklab, var(--ui-secondary) 12%, transparent)
    ),
    color-mix(in oklab, var(--ui-bg) 62%, transparent);
  -webkit-backdrop-filter: blur(22px) saturate(170%);
  backdrop-filter: blur(22px) saturate(170%);
  border: 1px solid color-mix(in oklab, white 16%, transparent);
  box-shadow:
    inset 0 1px 0 color-mix(in oklab, white 28%, transparent),
    0 24px 60px -16px rgb(0 0 0 / 0.5);
}

/* Its panes: a lighter frost on the glass. */
.cashier .pane {
  border-radius: 1.5rem;
  background: color-mix(in oklab, var(--ui-bg) 45%, transparent);
  border: 1px solid color-mix(in oklab, white 12%, transparent);
  box-shadow: inset 0 1px 0 color-mix(in oklab, white 20%, transparent);
}

.cashier .pane.rare {
  background:
    linear-gradient(160deg, color-mix(in oklab, var(--ui-secondary) 22%, transparent), transparent 60%),
    color-mix(in oklab, var(--ui-bg) 45%, transparent);
}
</style>
