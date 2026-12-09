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

import { CHIP_THEME_KEY, CHIP_THEMES, type ChipTheme, type ChipView, DEFAULT_CHIP_THEME } from '~/utils/chips';

/**
 * The cashier, over nine tenths of the screen: your chips as stacks of 3D
 * chips on a felt table (chips you can sell, and bonus), the chests on sale,
 * smallest first, with what each holds and costs in dollars and in SOL at
 * Pyth's price, and selling chips back. A high roller's cage rather than the
 * page's soft UI, in the theme the player picks (`CHIP_THEMES`: picked
 * here, it becomes the whole site's): a Chinese casino's cinnabar lacquer
 * under red lanterns, Vegas's
 * black and gold under marquee lights, a pirate ship's deck, or Bitcoin's
 * graphite and orange; its chests and chips dressed to match, opening as
 * they show, rattling while their purchase waits and throwing out chips
 * when it lands. Prices are worked out like the program does
 * (`chestLamports`, `sellLamports`); the program checks them again.
 */
const { t } = useI18n();
const chipsText = useChipsText();
const intl = useIntlLocale();
const { connected } = useWallet();
const chips = useChips();
const { purse, price, chests, priceIssue, live, cashierOpen } = chips;
const { client } = useSolana();
/** The red lanterns over the cage: where each hangs, how long its cord is and how slowly it sways. */
const lanterns = [
  { at: 'start-[34%]', drop: '0.25rem', sway: '5.2s' },
  { at: 'start-[44%]', drop: '1.25rem', sway: '6.1s' },
  { at: 'start-[54%]', drop: '0.5rem', sway: '5.6s' },
];
const glowId = useId();

/** The cage's theme: the site's, when it is one of the cashier's rooms; else the one this browser last picked. */
const site = useTheme();
const picked = ref<ChipTheme>(DEFAULT_CHIP_THEME);
const theme = computed(() => site.chips.value ?? picked.value);
const THEME_ICONS: Record<ChipTheme, string> = {
  chinese: 'i-lucide-coins',
  vegas: 'i-lucide-spade',
  pirate: 'i-lucide-skull',
  bitcoin: 'i-lucide-bitcoin',
};
onMounted(() => {
  try {
    const saved = localStorage.getItem(CHIP_THEME_KEY) as ChipTheme | null;
    if (saved && CHIP_THEMES.includes(saved)) picked.value = saved;
  } catch {
    // The default, for this visit.
  }
});
/** A room picked here dresses the whole site. */
function pickTheme(next: ChipTheme) {
  picked.value = next;
  site.set(next);
  try {
    localStorage.setItem(CHIP_THEME_KEY, next);
  } catch {
    // Kept for this visit only.
  }
}

const scroller = ref<HTMLElement | null>(null);
const scene = ref<{ burst: (key: string) => void } | null>(null);
/** No WebGL here: the stacks are drawn flat. */
const flat = ref(false);
const busy = ref<number | 'sell' | null>(null);

/** The chests the cashier sells now, smallest first: the rare one only while it is on sale. */
const shown = computed(() =>
  CHESTS.filter((chest) => chests.value === null || chest.id !== 6 || onSale(chests.value, chest.id)).sort((a, b) =>
    Number(a.chips - b.chips),
  ),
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
    if (await chips.buy(chest)) scene.value?.burst(`chest-${chest.id}`);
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
      content: `cashier cage-${theme} w-[90vw] max-w-none h-[90dvh] max-h-none sm:max-h-none rounded-2xl ring-0 shadow-none bg-transparent divide-y-0 overflow-hidden`,
    }"
  >
    <template #content="{ close }">
      <div class="relative flex h-full flex-col" data-testid="cashier" :data-cage="theme">
        <div
          v-if="theme === 'vegas'"
          class="marquee pointer-events-none absolute inset-x-10 top-2.5 h-2"
          aria-hidden="true"
        />
        <svg
          v-for="(lantern, i) in theme === 'chinese' ? lanterns : []"
          :key="i"
          viewBox="0 0 40 84"
          class="lantern pointer-events-none absolute top-0 hidden h-20 w-10 md:block"
          :class="lantern.at"
          :style="{ '--drop': lantern.drop, '--sway': lantern.sway }"
          aria-hidden="true"
        >
          <defs>
            <radialGradient :id="`${glowId}-red-${i}`" cx="45%" cy="42%" r="60%">
              <stop offset="0" stop-color="#ffb35c" />
              <stop offset="0.35" stop-color="#e8261f" />
              <stop offset="1" stop-color="#6d0610" />
            </radialGradient>
            <linearGradient :id="`${glowId}-gold-${i}`" x1="0" x2="1">
              <stop offset="0" stop-color="#8f5f14" />
              <stop offset="0.5" stop-color="#ffe7a1" />
              <stop offset="1" stop-color="#8f5f14" />
            </linearGradient>
          </defs>
          <line x1="20" y1="0" x2="20" y2="12" stroke="#c99a3e" stroke-width="1.2" />
          <rect x="13" y="11" width="14" height="5" rx="1.5" :fill="`url(#${glowId}-gold-${i})`" />
          <ellipse cx="20" cy="36" rx="18" ry="20.5" :fill="`url(#${glowId}-red-${i})`" />
          <g fill="none" stroke="#5c0309" stroke-opacity="0.5" stroke-width="0.8">
            <ellipse cx="20" cy="36" rx="11.5" ry="20.5" />
            <ellipse cx="20" cy="36" rx="4.5" ry="20.5" />
          </g>
          <ellipse class="lantern-flame" cx="20" cy="35" rx="7" ry="10" fill="#ffd27a" opacity="0.35" />
          <rect x="13" y="55" width="14" height="5" rx="1.5" :fill="`url(#${glowId}-gold-${i})`" />
          <circle cx="20" cy="63" r="2.2" fill="#e8b85c" />
          <path d="M16.5 65h7l2.5 19h-12z" fill="#c3121f" />
          <path d="M18 66v17M20 66v18M22 66v17" stroke="#ff6b5a" stroke-opacity="0.45" stroke-width="0.5" />
        </svg>
        <header class="flex items-start gap-4 px-5 pt-5 pb-3 sm:px-8 sm:pt-7">
          <div class="min-w-0">
            <p class="kicker">{{ t('cashier.kicker') }}</p>
            <h2 class="gilt mt-1 text-2xl font-normal tracking-[0.16em] uppercase sm:text-3xl sm:tracking-[0.24em]">
              {{ t('cashier.title') }}
            </h2>
          </div>
          <div
            class="relative z-10 ms-auto flex shrink-0 items-center gap-0.5 rounded-xl p-1 shadow-(--neu-in-sm)"
            role="group"
            :aria-label="t('cashier.theme')"
          >
            <UButton
              v-for="name in CHIP_THEMES"
              :key="name"
              size="sm"
              :icon="THEME_ICONS[name]"
              :label="t(`cashier.themes.${name}`)"
              :color="theme === name ? 'secondary' : 'neutral'"
              :variant="theme === name ? 'solid' : 'ghost'"
              class="rounded-lg"
              :ui="{ label: 'max-md:sr-only' }"
              :aria-pressed="theme === name"
              :data-testid="`cashier-theme-${name}`"
              @click="pickTheme(name)"
            />
          </div>
          <UButton
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            class="shrink-0"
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
                  class="mt-2 h-48 sm:h-60"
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
                <h3 class="gilt text-lg font-normal tracking-[0.16em] uppercase">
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
              <ul class="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <li
                  v-for="chest in shown"
                  :key="chest.id"
                  class="pane chest-card relative flex flex-col p-4"
                  :class="chest.id === 6 && 'rare'"
                  :data-testid="`chest-${chest.id}`"
                  :data-chip-hover="`chest-${chest.id}`"
                >
                  <UBadge
                    v-if="chest.bonus > 0n"
                    :label="t('cashier.off', { percent: discountOf(chest) })"
                    color="primary"
                    variant="solid"
                    class="hongbao absolute end-4 top-4 z-10"
                  />
                  <UBadge
                    v-if="chest.id === 6"
                    :label="t('cashier.rare')"
                    color="secondary"
                    variant="soft"
                    class="absolute start-4 top-4 z-10"
                  />
                  <div :data-chip-view="`chest-${chest.id}`" class="h-52">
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
                    class="bg-lucky buy mt-3 rounded-xl font-semibold text-white hover:opacity-95 disabled:opacity-50"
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
            ref="scene"
            class="pointer-events-none absolute inset-0"
            :views="views"
            :scroller="scroller"
            :theme="theme"
            :busy="typeof busy === 'number' ? `chest-${busy}` : null"
            @unsupported="flat = true"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>

<style>
/*
 * The cashier: a high roller's cage, the same by day and by night in every
 * site theme, and the one exception to the soft UI (as the music player's
 * glass). It has a palette per cage theme, so Nuxt UI's inputs and buttons
 * inside read it: its leaf (`--cage-gold`, gold, brass or orange), its ink,
 * its panes' lacquer, its glow and its discount badges, and the room behind
 * them (`--cage-room`). Chinese by default: cinnabar lacquer gone dark,
 * ivory lettering, red lanterns above and faint gold clouds drifting on it.
 * Double lines of leaf frame the cage and its panes.
 */
.cashier {
  color-scheme: dark;
  --cage-gold: oklch(82% 0.13 82);
  --cage-gold-deep: oklch(58% 0.12 70);
  --cage-gold-light: oklch(94% 0.08 90);
  --cage-ink: oklch(13% 0.04 22);
  --cage-pane-top: oklch(23% 0.085 25 / 0.88);
  --cage-pane-bottom: oklch(14% 0.05 22 / 0.92);
  --cage-glow: oklch(55% 0.2 30 / 0.6);
  --cage-badge: oklch(58% 0.22 27);
  --cage-badge-deep: oklch(44% 0.19 25);
  --cage-badge-ink: var(--cage-gold-light);
  --cage-room:
    radial-gradient(50% 38% at 45% -6%, oklch(62% 0.2 35 / 0.5), transparent 75%),
    radial-gradient(70% 50% at 50% 115%, oklch(50% 0.14 55 / 0.22), transparent 70%),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='150' viewBox='0 0 220 150'%3E%3Cg fill='none' stroke='%23e8b85c' stroke-opacity='.07' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M18 66c-10-2-12-16-2-19s16 6 10 12-12 0-8-4M28 58c-2-16 18-24 28-12 6-10 24-6 22 8-1 9-12 10-14 3M8 74h62c10 0 16 6 12 12'/%3E%3Cpath d='M128 136c-10-2-12-16-2-19s16 6 10 12-12 0-8-4M138 128c-2-16 18-24 28-12 6-10 24-6 22 8-1 9-12 10-14 3M118 144h62c10 0 16 6 12 12'/%3E%3C/g%3E%3C/svg%3E"),
    linear-gradient(180deg, oklch(25% 0.1 25), oklch(13% 0.045 22));
  --ui-bg: oklch(17% 0.05 25);
  --ui-bg-muted: oklch(20% 0.06 25);
  --ui-bg-elevated: oklch(23% 0.07 25);
  --ui-bg-accented: oklch(28% 0.08 25);
  --ui-bg-inverted: var(--cage-gold);
  --ui-border: oklch(35% 0.08 40);
  --ui-border-muted: oklch(28% 0.07 30);
  --ui-border-accented: oklch(50% 0.1 70);
  --ui-primary: oklch(64% 0.22 27);
  --ui-secondary: var(--cage-gold);
  --ui-text-dimmed: oklch(62% 0.05 60);
  --ui-text-muted: oklch(77% 0.05 70);
  --ui-text-toned: oklch(87% 0.04 80);
  --ui-text: oklch(93% 0.03 85);
  --ui-text-highlighted: oklch(98% 0.02 90);
  --ui-text-inverted: oklch(20% 0.07 25);
  --neu-hi: oklch(38% 0.1 30 / 0.35);
  --neu-lo: oklch(5% 0.02 25 / 0.85);
  --neu-rim: oklch(85% 0.12 80 / 0.12);
  --lucky-from: oklch(55% 0.22 27);
  --lucky-to: oklch(74% 0.15 70);
  background: var(--cage-room);
  border: 1px solid color-mix(in oklch, var(--cage-gold) 60%, transparent);
  box-shadow:
    inset 0 1px 0 color-mix(in oklch, var(--cage-gold-light) 25%, transparent),
    0 0 0 1px var(--cage-ink),
    0 30px 80px -20px rgb(0 0 0 / 0.7),
    0 0 120px -40px var(--cage-glow);
}

/* Vegas: black lacquer and gold under a magenta neon, art deco fans on the walls, marquee lights along the top. */
.cashier.cage-vegas {
  --cage-gold: oklch(84% 0.14 85);
  --cage-gold-deep: oklch(60% 0.12 75);
  --cage-gold-light: oklch(95% 0.07 90);
  --cage-ink: oklch(10% 0.02 320);
  --cage-pane-top: oklch(20% 0.04 320 / 0.9);
  --cage-pane-bottom: oklch(11% 0.02 320 / 0.94);
  --cage-glow: oklch(65% 0.27 350 / 0.6);
  --cage-badge: oklch(62% 0.26 350);
  --cage-badge-deep: oklch(48% 0.23 345);
  --cage-room:
    radial-gradient(55% 40% at 50% -8%, oklch(62% 0.27 350 / 0.42), transparent 75%),
    radial-gradient(70% 50% at 50% 115%, oklch(70% 0.14 80 / 0.18), transparent 70%),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='60' viewBox='0 0 120 60'%3E%3Cg fill='none' stroke='%23f0c45c' stroke-opacity='.07' stroke-width='1.5'%3E%3Cpath d='M0 60a60 60 0 0 1 120 0M15 60a45 45 0 0 1 90 0M30 60a30 30 0 0 1 60 0M60 60V0M60 60 18 18M60 60l42-42'/%3E%3C/g%3E%3C/svg%3E"),
    linear-gradient(180deg, oklch(20% 0.05 320), oklch(9% 0.02 300));
  --ui-bg: oklch(15% 0.03 320);
  --ui-bg-muted: oklch(18% 0.035 320);
  --ui-bg-elevated: oklch(22% 0.04 320);
  --ui-bg-accented: oklch(27% 0.05 320);
  --ui-border: oklch(35% 0.06 320);
  --ui-border-muted: oklch(27% 0.05 320);
  --ui-primary: oklch(66% 0.26 350);
  --ui-text-dimmed: oklch(62% 0.04 330);
  --ui-text-muted: oklch(78% 0.03 330);
  --ui-text-toned: oklch(88% 0.02 330);
  --ui-text-inverted: oklch(18% 0.04 320);
  --neu-hi: oklch(40% 0.08 320 / 0.35);
  --neu-lo: oklch(4% 0.01 320 / 0.85);
  --lucky-from: oklch(60% 0.26 350);
  --lucky-to: oklch(80% 0.15 80);
}

/* Pirate: a ship's deck at night, sea-worn planks over dark water, brass, and a lantern's warm light. */
.cashier.cage-pirate {
  --cage-gold: oklch(78% 0.11 75);
  --cage-gold-deep: oklch(52% 0.09 60);
  --cage-gold-light: oklch(92% 0.06 85);
  --cage-ink: oklch(12% 0.03 50);
  --cage-pane-top: oklch(26% 0.04 55 / 0.9);
  --cage-pane-bottom: oklch(15% 0.03 50 / 0.94);
  --cage-glow: oklch(65% 0.14 60 / 0.5);
  --cage-badge: oklch(50% 0.17 28);
  --cage-badge-deep: oklch(38% 0.14 25);
  --cage-room:
    radial-gradient(45% 40% at 20% -5%, oklch(72% 0.14 65 / 0.4), transparent 75%),
    radial-gradient(80% 50% at 50% 115%, oklch(45% 0.07 220 / 0.3), transparent 70%),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='40' viewBox='0 0 160 40'%3E%3Cpath d='M0 30c20-14 40-14 60 0s40 14 60 0 30-10 40-6' fill='none' stroke='%23d9b46a' stroke-opacity='.06' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E"),
    repeating-linear-gradient(180deg, transparent 0 46px, oklch(8% 0.02 50 / 0.35) 46px 48px),
    linear-gradient(180deg, oklch(25% 0.045 55), oklch(13% 0.03 235));
  --ui-bg: oklch(17% 0.03 55);
  --ui-bg-muted: oklch(20% 0.035 55);
  --ui-bg-elevated: oklch(24% 0.04 55);
  --ui-bg-accented: oklch(29% 0.045 55);
  --ui-border: oklch(36% 0.05 60);
  --ui-border-muted: oklch(28% 0.04 55);
  --ui-primary: oklch(58% 0.18 30);
  --ui-text-dimmed: oklch(63% 0.04 70);
  --ui-text-muted: oklch(78% 0.04 75);
  --ui-text-toned: oklch(88% 0.035 80);
  --ui-text-inverted: oklch(18% 0.03 50);
  --neu-hi: oklch(40% 0.05 60 / 0.35);
  --neu-lo: oklch(5% 0.02 50 / 0.85);
  --lucky-from: oklch(52% 0.17 30);
  --lucky-to: oklch(76% 0.12 75);
}

/* Bitcoin: a vault of graphite and orange, circuit traces running over it. */
.cashier.cage-bitcoin {
  --cage-gold: oklch(76% 0.17 60);
  --cage-gold-deep: oklch(58% 0.16 50);
  --cage-gold-light: oklch(90% 0.1 75);
  --cage-ink: oklch(10% 0.005 260);
  --cage-pane-top: oklch(21% 0.008 260 / 0.9);
  --cage-pane-bottom: oklch(12% 0.005 260 / 0.94);
  --cage-glow: oklch(70% 0.18 55 / 0.5);
  --cage-badge: oklch(74% 0.18 58);
  --cage-badge-deep: oklch(62% 0.17 48);
  --cage-badge-ink: oklch(15% 0.01 260);
  --cage-room:
    radial-gradient(50% 38% at 50% -8%, oklch(70% 0.18 55 / 0.35), transparent 75%),
    radial-gradient(70% 50% at 50% 115%, oklch(60% 0.15 50 / 0.15), transparent 70%),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cg fill='none' stroke='%23f7931a' stroke-opacity='.08' stroke-width='1.5'%3E%3Cpath d='M10 30h40l20 20h50M30 100h30l20-20h40l20 20M90 150v-30l20-20M140 10v30l-10 10'/%3E%3C/g%3E%3Cg fill='%23f7931a' fill-opacity='.12'%3E%3Ccircle cx='120' cy='50' r='3'/%3E%3Ccircle cx='10' cy='30' r='3'/%3E%3Ccircle cx='140' cy='100' r='3'/%3E%3Ccircle cx='90' cy='150' r='3'/%3E%3Ccircle cx='130' cy='50' r='3'/%3E%3C/g%3E%3C/svg%3E"),
    linear-gradient(180deg, oklch(20% 0.01 260), oklch(9% 0.005 260));
  --ui-bg: oklch(15% 0.005 260);
  --ui-bg-muted: oklch(18% 0.006 260);
  --ui-bg-elevated: oklch(22% 0.008 260);
  --ui-bg-accented: oklch(27% 0.01 260);
  --ui-border: oklch(34% 0.01 260);
  --ui-border-muted: oklch(27% 0.008 260);
  --ui-primary: oklch(72% 0.18 55);
  --ui-text-dimmed: oklch(62% 0.01 260);
  --ui-text-muted: oklch(76% 0.01 260);
  --ui-text-toned: oklch(87% 0.008 260);
  --ui-text: oklch(94% 0.005 260);
  --ui-text-highlighted: oklch(99% 0 0);
  --ui-text-inverted: oklch(15% 0.01 260);
  --neu-hi: oklch(36% 0.01 260 / 0.35);
  --neu-lo: oklch(3% 0 0 / 0.85);
  --lucky-from: oklch(66% 0.19 48);
  --lucky-to: oklch(80% 0.15 72);
}

/* The inner of its two lines of leaf. */
.cashier::after {
  content: '';
  position: absolute;
  inset: 7px;
  border: 1px solid color-mix(in oklch, var(--cage-gold) 28%, transparent);
  border-radius: calc(var(--ui-radius) * 4 - 7px);
  pointer-events: none;
}

/* Its panes: lacquer a shade deeper, framed in two lines of leaf, with brackets in their corners. */
.cashier .pane {
  position: relative;
  border-radius: calc(var(--ui-radius) * 3);
  background: linear-gradient(180deg, var(--cage-pane-top), var(--cage-pane-bottom));
  border: 1px solid color-mix(in oklch, var(--cage-gold) 38%, transparent);
  box-shadow:
    inset 0 1px 0 color-mix(in oklch, var(--cage-gold-light) 16%, transparent),
    inset 0 0 0 4px color-mix(in oklch, var(--cage-pane-bottom) 50%, transparent),
    inset 0 0 0 5px color-mix(in oklch, var(--cage-gold) 12%, transparent),
    0 18px 40px -24px rgb(0 0 0 / 0.9);
}

.cashier .pane::before {
  --c: color-mix(in oklch, var(--cage-gold) 70%, transparent);
  content: '';
  position: absolute;
  inset: 10px;
  pointer-events: none;
  background:
    linear-gradient(var(--c), var(--c)) top left / 16px 1.5px,
    linear-gradient(var(--c), var(--c)) top left / 1.5px 16px,
    linear-gradient(var(--c), var(--c)) top right / 16px 1.5px,
    linear-gradient(var(--c), var(--c)) top right / 1.5px 16px,
    linear-gradient(var(--c), var(--c)) bottom left / 16px 1.5px,
    linear-gradient(var(--c), var(--c)) bottom left / 1.5px 16px,
    linear-gradient(var(--c), var(--c)) bottom right / 16px 1.5px,
    linear-gradient(var(--c), var(--c)) bottom right / 1.5px 16px;
  background-repeat: no-repeat;
}

/* The rare chest's card: black, its leaf brighter. */
.cashier .pane.rare {
  background:
    radial-gradient(80% 60% at 50% 30%, color-mix(in oklch, var(--cage-gold) 16%, transparent), transparent 70%),
    linear-gradient(180deg, oklch(18% 0.02 40 / 0.95), oklch(9% 0.01 30 / 0.96));
  border-color: color-mix(in oklch, var(--cage-gold-light) 60%, transparent);
}

/* A chest's card lights up under the pointer, its chest lifting out of it. */
.cashier .chest-card:hover,
.cashier .chest-card:focus-within {
  border-color: color-mix(in oklch, var(--cage-gold-light) 70%, transparent);
  box-shadow:
    inset 0 1px 0 color-mix(in oklch, var(--cage-gold-light) 22%, transparent),
    inset 0 0 0 4px color-mix(in oklch, var(--cage-pane-bottom) 50%, transparent),
    inset 0 0 0 5px color-mix(in oklch, var(--cage-gold) 22%, transparent),
    0 24px 50px -22px var(--cage-glow);
}

/* Lettering in leaf. */
.cashier .gilt {
  background-image: linear-gradient(
    100deg,
    var(--cage-gold-deep) 0%,
    var(--cage-gold) 30%,
    var(--cage-gold-light) 45%,
    var(--cage-gold) 60%,
    var(--cage-gold-deep) 100%
  );
  background-size: 250% 100%;
  background-position: 30% 0;
  background-clip: text;
  color: transparent;
}

/* A discount as a red envelope (红包) in the Chinese room, the theme's badge elsewhere: edged and lettered in leaf. */
.cashier .hongbao {
  border-radius: 0.3rem;
  background: linear-gradient(180deg, var(--cage-badge), var(--cage-badge-deep));
  color: var(--cage-badge-ink);
  font-weight: 700;
  box-shadow:
    inset 0 0 0 1px color-mix(in oklch, var(--cage-gold) 70%, transparent),
    0 6px 14px -6px var(--cage-badge-deep);
}

/* The chest's price paid in the brand's colours, its edge of leaf lit. */
.cashier .buy {
  text-shadow: 0 1px 2px rgb(0 0 0 / 0.45);
  box-shadow:
    inset 0 1px 0 color-mix(in oklch, var(--cage-gold-light) 50%, transparent),
    inset 0 0 0 1px color-mix(in oklch, var(--cage-gold) 45%, transparent),
    0 10px 24px -10px color-mix(in oklch, var(--ui-primary) 80%, transparent);
}

.cashier .lantern {
  translate: -50% var(--drop);
  transform-origin: 50% 0;
  filter: drop-shadow(0 8px 18px oklch(62% 0.22 32 / 0.65));
}

/* Vegas's marquee: a row of dim bulbs, one in three lit. */
.cashier .marquee {
  --lit: radial-gradient(circle, var(--cage-gold-light) 0 2.5px, transparent 3.5px);
  --dim: radial-gradient(circle, color-mix(in oklch, var(--cage-gold-deep) 55%, transparent) 0 2px, transparent 3px);
  background:
    var(--lit) 0 50% / 24px 100% repeat-x,
    var(--dim) 0 50% / 8px 100% repeat-x;
  filter: drop-shadow(0 0 4px var(--cage-gold)) drop-shadow(0 0 10px var(--cage-glow));
}

@media (prefers-reduced-motion: no-preference) {
  .cashier .lantern {
    animation: lantern-sway var(--sway) ease-in-out infinite alternate;
  }
  .cashier .lantern-flame {
    animation: lantern-flicker 2.8s ease-in-out infinite;
  }
  .cashier .marquee {
    animation: marquee-chase 0.9s steps(3) infinite;
  }
  .cashier .gilt {
    animation: gilt-shine 7s ease-in-out infinite;
  }
  .cashier .chest-card {
    transition:
      translate 0.45s var(--ease-spring),
      box-shadow 0.45s,
      border-color 0.45s;
  }
  .cashier .chest-card:hover,
  .cashier .chest-card:focus-within {
    translate: 0 -4px;
  }
}

@keyframes lantern-sway {
  from {
    rotate: -3.5deg;
  }
  to {
    rotate: 3.5deg;
  }
}

@keyframes lantern-flicker {
  50% {
    opacity: 0.6;
  }
  70% {
    opacity: 0.42;
  }
}

@keyframes gilt-shine {
  0%,
  100% {
    background-position: 100% 0;
  }
  50% {
    background-position: 0% 0;
  }
}

/* The lit bulbs step along, one bulb a step. */
@keyframes marquee-chase {
  to {
    background-position:
      24px 50%,
      0 50%;
  }
}
</style>
