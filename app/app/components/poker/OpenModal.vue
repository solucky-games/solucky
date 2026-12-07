<script setup lang="ts">
import { MAX_ROYALTY_BPS, POKER_MAX_LATE_SECONDS, POKER_MAX_SEATS } from '@solucky/client';

import type { PokerTerms } from '~/utils/poker';

/**
 * The terms of a new poker table, set by its creator: seats, the buy-in
 * range, the blinds and how fast they double, how long late entry stays
 * open, the creator's royalty (up to 30% of the chips sold) and how many
 * places are paid, with each one's share. What the program would refuse is
 * said here first.
 */
const props = defineProps<{
  /** The lowest buy-in the game takes (chips) and the house's fee. */
  minBuyIn: bigint;
  feeBps: number;
  busy: boolean;
}>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ submit: [terms: PokerTerms] }>();
const { t } = useI18n();
const chipsText = useChipsText();

const floor = Number(props.minBuyIn);

const seats = ref(6);
const minBuy = ref(floor);
const maxBuy = ref(floor * 5);
const smallBlind = ref(Math.max(1, Math.round(floor / 100)));
const levelMinutes = ref(10);
const lateMinutes = ref(15);
const royalty = ref(5);
const winners = ref(1);
/** Usual shares for one, two and three paid places. */
const DEFAULT_SHARES: Record<number, number[]> = { 1: [100], 2: [65, 35], 3: [50, 30, 20] };
const shares = ref([100, 0, 0]);
watch(winners, (count) => {
  shares.value = [0, 1, 2].map((i) => DEFAULT_SHARES[count]![i] ?? 0);
});

const terms = computed<PokerTerms>(() => ({
  seats: seats.value,
  minBuy: Math.round(Math.max(0, minBuy.value || 0)),
  maxBuy: Math.round(Math.max(0, maxBuy.value || 0)),
  smallBlind: Math.round(smallBlind.value || 0),
  levelSeconds: Math.round((levelMinutes.value || 0) * 60),
  lateSeconds: Math.round((lateMinutes.value || 0) * 60),
  royaltyBps: Math.round((royalty.value || 0) * 100),
  payoutBps: shares.value.map((share) => Math.round((share || 0) * 100)) as [number, number, number],
}));

const problem = computed(() => {
  const { minBuy: min, payoutBps: bps, smallBlind: small } = terms.value;
  if (bps[0] + bps[1] + bps[2] !== 10_000 || bps[0] < bps[1] || bps[1] < bps[2]) return t('poker.terms.sum');
  if (small < 1 || small * 2 > min) return t('poker.terms.blindTooBig');
  return null;
});
const valid = computed(() => !problem.value && terms.value.minBuy >= floor && maxBuy.value >= minBuy.value);
const split = computed(() =>
  t('poker.terms.split', {
    fee: props.feeBps / 100,
    royalty: royalty.value,
    prize: 100 - props.feeBps / 100 - royalty.value,
  }),
);
</script>

<template>
  <UModal v-model:open="open" :title="t('poker.terms.title')" :description="t('poker.terms.hint')">
    <template #body>
      <form class="space-y-5" data-testid="poker-terms" @submit.prevent="valid && emit('submit', terms)">
        <div class="grid grid-cols-2 gap-4">
          <UFormField :label="t('poker.terms.minBuy')">
            <UInputNumber
              v-model="minBuy"
              :min="floor"
              :step="floor"
              :format-options="{ maximumFractionDigits: 0 }"
              class="w-full"
            />
          </UFormField>
          <UFormField :label="t('poker.terms.maxBuy')">
            <UInputNumber
              v-model="maxBuy"
              :min="minBuy"
              :step="floor"
              :format-options="{ maximumFractionDigits: 0 }"
              class="w-full"
            />
          </UFormField>
          <p class="col-span-2 -mt-2 text-xs text-muted">
            {{ t('poker.terms.buyHint', { min: chipsText(props.minBuyIn) }) }}
          </p>
          <UFormField :label="t('poker.terms.seats')">
            <UInputNumber v-model="seats" :min="2" :max="POKER_MAX_SEATS" class="w-full" />
          </UFormField>
          <UFormField
            :label="t('poker.terms.smallBlind')"
            :hint="t('poker.terms.smallBlindHint', { bb: formatNumber(terms.smallBlind * 2) })"
          >
            <UInputNumber v-model="smallBlind" :min="1" class="w-full" />
          </UFormField>
          <UFormField :label="t('poker.terms.level')" :help="t('poker.terms.levelHint')">
            <UInputNumber v-model="levelMinutes" :min="0" :max="240" class="w-full" />
          </UFormField>
          <UFormField :label="t('poker.terms.late')">
            <UInputNumber v-model="lateMinutes" :min="0" :max="POKER_MAX_LATE_SECONDS / 60" class="w-full" />
          </UFormField>
          <p class="col-span-2 -mt-2 text-xs text-muted">{{ t('poker.terms.lateHint') }}</p>
        </div>

        <UFormField :label="t('poker.terms.royalty')" :help="t('poker.terms.royaltyHint', { percent: royalty })">
          <div class="flex items-center gap-3">
            <USlider v-model="royalty" :min="0" :max="MAX_ROYALTY_BPS / 100" :step="1" class="flex-1" />
            <span class="readout w-12 text-end tabular-nums">{{ royalty }}%</span>
          </div>
        </UFormField>

        <UFormField :label="t('poker.terms.winners')">
          <div class="grid grid-cols-3 gap-2" role="group">
            <UButton
              v-for="n in 3"
              :key="n"
              :label="String(n)"
              :variant="winners === n ? 'solid' : 'soft'"
              :color="winners === n ? 'primary' : 'neutral'"
              :aria-pressed="winners === n"
              block
              @click="winners = n"
            />
          </div>
        </UFormField>
        <div v-if="winners > 1" class="grid gap-3" :class="winners === 2 ? 'grid-cols-2' : 'grid-cols-3'">
          <UFormField v-for="n in winners" :key="n" :label="t('poker.terms.share', { n })">
            <UInputNumber v-model="shares[n - 1]" :min="1" :max="100" class="w-full" />
          </UFormField>
        </div>

        <p class="rounded-2xl px-4 py-3 text-sm shadow-(--neu-in-sm)" :class="problem ? 'text-error' : 'text-muted'">
          {{ problem ?? split }}
        </p>
        <UButton
          type="submit"
          :label="t('poker.terms.submit')"
          icon="i-lucide-plus"
          block
          size="lg"
          :loading="props.busy"
          :disabled="!valid || props.busy"
        />
      </form>
    </template>
  </UModal>
</template>
