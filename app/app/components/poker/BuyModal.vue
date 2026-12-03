<script setup lang="ts">
import { chipsOf, lamportsOfChips, lamportsToSol } from '@solucky/client';

import type { PokerTerms } from '~/utils/poker';

/**
 * Buying chips at a poker table: how much, within the table's range, the
 * chips it gives, and where the chips sold go (the paid places, the house,
 * the table's creator) before the wallet is asked.
 */
const props = defineProps<{ terms: PokerTerms; feeBps: number; busy: boolean }>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ submit: [lamports: bigint] }>();
const { t } = useI18n();

const min = computed(() => lamportsToSol(lamportsOfChips(props.terms.minBuy)));
const max = computed(() => lamportsToSol(lamportsOfChips(props.terms.maxBuy)));
const amount = ref(min.value);
watch(open, (now) => {
  if (now) amount.value = min.value;
});
/** Whole chips, inside the range. */
const chips = computed(() =>
  Math.min(props.terms.maxBuy, Math.max(props.terms.minBuy, chipsOf(BigInt(Math.round((amount.value || 0) * 1e9))))),
);
const lamports = computed(() => lamportsOfChips(chips.value));
const split = computed(() =>
  t('poker.buy.split', {
    places: props.terms.payoutBps
      .filter((bps) => bps > 0)
      .map((bps, i) => t('poker.buy.placeShare', { n: i + 1, percent: bps / 100 }))
      .join(', '),
    fee: props.feeBps / 100,
    royalty: props.terms.royaltyBps / 100,
  }),
);
</script>

<template>
  <UModal v-model:open="open" :title="t('poker.buy.title')">
    <template #body>
      <form class="space-y-5" data-testid="poker-buy" @submit.prevent="emit('submit', lamports)">
        <UFormField
          :label="t('poker.buy.amount')"
          :hint="
            t('poker.buy.range', {
              min: formatSol(lamportsOfChips(terms.minBuy)),
              max: formatSol(lamportsOfChips(terms.maxBuy)),
            })
          "
        >
          <UInputNumber
            v-model="amount"
            :min="min"
            :max="max"
            :step="min"
            :format-options="{ maximumFractionDigits: 4 }"
            class="w-full"
          />
        </UFormField>
        <USlider
          v-if="max > min"
          v-model="amount"
          :min="min"
          :max="max"
          :step="0.0001"
          :aria-label="t('poker.buy.amount')"
        />
        <p class="readout text-center text-lg">{{ t('poker.buy.gets', { chips: formatNumber(chips) }) }}</p>
        <p class="rounded-2xl px-4 py-3 text-sm text-pretty text-muted shadow-(--neu-in-sm)">{{ split }}</p>
        <UButton
          type="submit"
          :label="t('poker.buy.submit', { amount: formatSol(lamports) })"
          block
          size="lg"
          :loading="props.busy"
          :disabled="props.busy"
        />
      </form>
    </template>
  </UModal>
</template>
