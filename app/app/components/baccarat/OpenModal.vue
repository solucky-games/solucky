<script setup lang="ts">
import { lamportsToSol, tableSplit } from '@solucky/client';

import { BACCARAT_FORMATS, BACCARAT_MAX_SIDE } from '~/utils/baccarat';
import type { NewBaccaratTable } from '~/composables/useBaccarat';

/**
 * The terms of a new baccarat table, set by its creator: what a seat costs,
 * how many seats Player and Banker have, how many hands it plays, and
 * whether the creator sits (and pays the entry) or only hosts.
 */
const props = defineProps<{
  /** The lowest entry the game takes (lamports) and the house's fee. */
  minEntry: bigint;
  feeBps: number;
  busy: boolean;
}>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ submit: [terms: NewBaccaratTable] }>();
const { t } = useI18n();

const floor = lamportsToSol(props.minEntry);
const entry = ref(floor);
const sides = ref<[number, number]>([1, 1]);
/** One hand, a number of them, or no limit. */
const life = ref<'one' | 'many' | 'open'>('one');
const many = ref(5);
const seat = ref<'0' | '1' | 'host'>('0');

const lamports = computed(() => BigInt(Math.round(Math.max(0, entry.value || 0) * 1e9)));
const valid = computed(
  () => lamports.value >= props.minEntry && (life.value !== 'many' || (many.value >= 2 && many.value <= 65_535)),
);
const formats = BACCARAT_FORMATS.map(([player, banker]) => ({
  player,
  banker,
  label: `${player} ${t('baccarat.floor.vs')} ${banker}`,
}));
const isFormat = (player: number, banker: number) => sides.value[0] === player && sides.value[1] === banker;
const lives = computed(() => [
  { value: 'one', label: t('baccarat.terms.one') },
  { value: 'many', label: t('baccarat.terms.many') },
  { value: 'open', label: t('baccarat.terms.noLimit') },
]);
const seatOptions = computed(() => [
  { value: '0', label: t('baccarat.player') },
  { value: '1', label: t('baccarat.banker') },
  { value: 'host', label: t('baccarat.terms.hostOnly') },
]);
const split = computed(() => {
  const { prize, royalty, fee } = tableSplit(10_000n, props.feeBps);
  return t('baccarat.split', { prize: Number(prize) / 100, royalty: Number(royalty) / 100, fee: Number(fee) / 100 });
});

function submit() {
  if (!valid.value) return;
  emit('submit', {
    entry: lamports.value,
    sides: [...sides.value],
    rounds: life.value === 'one' ? 1 : life.value === 'many' ? Math.round(many.value) : 0,
    side: seat.value === 'host' ? null : (Number(seat.value) as 0 | 1),
  });
}
</script>

<template>
  <UModal v-model:open="open" :title="t('baccarat.terms.title')" :description="split">
    <template #body>
      <form class="space-y-5" data-testid="baccarat-terms" @submit.prevent="submit">
        <UFormField
          :label="t('baccarat.terms.entry')"
          :help="t('baccarat.terms.minEntry', { amount: formatSol(minEntry) })"
        >
          <UInputNumber
            v-model="entry"
            :min="floor"
            :step="floor"
            :format-options="{ maximumFractionDigits: 4 }"
            class="w-full"
          />
        </UFormField>

        <UFormField :label="t('baccarat.terms.format')">
          <div class="flex flex-wrap gap-2">
            <UButton
              v-for="format in formats"
              :key="format.label"
              :label="format.label"
              :color="isFormat(format.player, format.banker) ? 'primary' : 'neutral'"
              :variant="isFormat(format.player, format.banker) ? 'solid' : 'soft'"
              size="sm"
              @click="sides = [format.player, format.banker]"
            />
          </div>
          <div class="mt-3 grid grid-cols-2 gap-3">
            <UFormField :label="t('baccarat.terms.playerSeats')" size="sm">
              <UInputNumber v-model="sides[0]" :min="1" :max="BACCARAT_MAX_SIDE" class="w-full" />
            </UFormField>
            <UFormField :label="t('baccarat.terms.bankerSeats')" size="sm">
              <UInputNumber v-model="sides[1]" :min="1" :max="BACCARAT_MAX_SIDE" class="w-full" />
            </UFormField>
          </div>
        </UFormField>

        <UFormField :label="t('baccarat.terms.rounds')">
          <URadioGroup v-model="life" :items="lives" orientation="horizontal" />
          <UInputNumber
            v-if="life === 'many'"
            v-model="many"
            :min="2"
            :max="65535"
            class="mt-3 w-full"
            :aria-label="t('baccarat.terms.rounds')"
          />
        </UFormField>

        <UFormField :label="t('baccarat.terms.seat')">
          <URadioGroup v-model="seat" :items="seatOptions" orientation="horizontal" />
        </UFormField>

        <UButton
          type="submit"
          block
          size="lg"
          :label="
            seat === 'host'
              ? t('baccarat.terms.submit')
              : t('baccarat.terms.submitFor', { amount: formatSol(lamports) })
          "
          :loading="busy"
          :disabled="busy || !valid"
        />
      </form>
    </template>
  </UModal>
</template>
