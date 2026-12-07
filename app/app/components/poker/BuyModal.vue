<script setup lang="ts">
import type { PokerTerms } from '~/utils/poker';

/**
 * Buying in at a poker table with chips from the purse: how many, within
 * the table's range, and where the chips sold go (the paid places, the
 * house, the table's creator).
 */
const props = defineProps<{ terms: PokerTerms; feeBps: number; busy: boolean }>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ submit: [chips: bigint] }>();
const { t } = useI18n();
const chipsText = useChipsText();

const min = computed(() => props.terms.minBuy);
const max = computed(() => props.terms.maxBuy);
const amount = ref(min.value);
watch(open, (now) => {
  if (now) amount.value = min.value;
});
/** Whole chips, inside the range. */
const chips = computed(() => Math.min(max.value, Math.max(min.value, Math.round(amount.value || 0))));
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
      <form class="space-y-5" data-testid="poker-buy" @submit.prevent="emit('submit', BigInt(chips))">
        <UFormField
          :label="t('poker.buy.amount')"
          :hint="
            t('poker.buy.range', {
              min: chipsText(terms.minBuy),
              max: chipsText(terms.maxBuy),
            })
          "
        >
          <UInputNumber
            v-model="amount"
            :min="min"
            :max="max"
            :step="Math.max(1, terms.smallBlind)"
            :format-options="{ maximumFractionDigits: 0 }"
            class="w-full"
          />
        </UFormField>
        <USlider
          v-if="max > min"
          v-model="amount"
          :min="min"
          :max="max"
          :step="1"
          :aria-label="t('poker.buy.amount')"
        />
        <p class="rounded-2xl px-4 py-3 text-sm text-pretty text-muted shadow-(--neu-in-sm)">{{ split }}</p>
        <UButton
          type="submit"
          :label="t('poker.buy.submit', { amount: chipsText(chips) })"
          block
          size="lg"
          :loading="props.busy"
          :disabled="props.busy"
        />
      </form>
    </template>
  </UModal>
</template>
