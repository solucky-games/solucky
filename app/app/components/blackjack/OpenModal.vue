<script setup lang="ts">
import { potSplit } from '@solucky/client';

import { BLACKJACK_MAX_SIDE, BLACKJACK_TARGETS, type BlackjackTerms } from '~/utils/blackjack';

/**
 * A new blackjack table, as its creator sets it: the entry every seat pays,
 * the players on each side and the hands a side must win. It says how the
 * full table's pot would be paid. `rival` names the player it is opened to
 * challenge: one against one unless changed. `like` is a table to repeat.
 */
const props = defineProps<{
  /** The lowest entry the game takes (chips) and the house's fee. */
  minEntry: bigint;
  feeBps: number;
  busy: boolean;
  rival?: string | null;
  like?: BlackjackTerms;
}>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ submit: [table: NewBlackjackTable] }>();
const { t } = useI18n();
const chipsText = useChipsText();

const floor = Number(props.minEntry);
const amount = ref(floor);
/** Every pair of sides, the creator's first: 1 v 1, 2 v 1 … 3 v 3. */
const FORMATS = Array.from({ length: BLACKJACK_MAX_SIDE ** 2 }, (_, i): [number, number] => [
  Math.floor(i / BLACKJACK_MAX_SIDE) + 1,
  (i % BLACKJACK_MAX_SIDE) + 1,
]);
const sides = ref<[number, number]>([1, 1]);
const target = ref<number>(BLACKJACK_TARGETS[1]);
watch(open, (now) => {
  if (!now) return;
  if (props.rival) sides.value = [1, 1];
  if (!props.like) return;
  amount.value = Math.max(floor, Number(props.like.entry));
  sides.value = [...props.like.sides];
  target.value = props.like.target;
});

const entry = computed(() => BigInt(Math.round(Math.max(0, amount.value || 0))));
const valid = computed(() => entry.value >= props.minEntry);
const split = computed(() => {
  const pot = entry.value * BigInt(sides.value[0] + sides.value[1]);
  const mine = potSplit(pot, props.feeBps, sides.value[0]);
  return t('blackjack.open.split', {
    pot: chipsText(pot),
    each: chipsText(mine.payout),
    other: chipsText(potSplit(pot, props.feeBps, sides.value[1]).payout),
    creator: chipsText(mine.royalty),
    house: chipsText(mine.fee),
  });
});
const same = (a: readonly number[], b: readonly number[]) => a[0] === b[0] && a[1] === b[1];
</script>

<template>
  <UModal
    v-model:open="open"
    :title="rival ? t('blackjack.open.challenge', { name: rival }) : t('blackjack.open.title')"
    :description="t('blackjack.open.hint')"
  >
    <template #body>
      <form
        class="space-y-5"
        data-testid="blackjack-terms"
        @submit.prevent="valid && emit('submit', { entry, sides, target })"
      >
        <UFormField
          :label="t('blackjack.open.entry')"
          :help="t('blackjack.open.entryHint', { min: chipsText(minEntry) })"
        >
          <UInputNumber
            v-model="amount"
            :min="floor"
            :step="floor"
            :format-options="{ maximumFractionDigits: 0 }"
            class="w-full"
          />
        </UFormField>
        <UFormField :label="t('blackjack.open.format')">
          <div class="grid grid-cols-3 gap-2" role="group">
            <UButton
              v-for="format in FORMATS"
              :key="format.join()"
              :label="t('blackjack.versus', { a: format[0], b: format[1] })"
              :variant="same(sides, format) ? 'solid' : 'soft'"
              :color="same(sides, format) ? 'primary' : 'neutral'"
              :aria-pressed="same(sides, format)"
              block
              @click="sides = format"
            />
          </div>
        </UFormField>
        <UFormField :label="t('blackjack.open.target')">
          <div class="grid grid-cols-3 gap-2" role="group">
            <UButton
              v-for="n in BLACKJACK_TARGETS"
              :key="n"
              :label="t('blackjack.firstTo', { n })"
              :variant="target === n ? 'solid' : 'soft'"
              :color="target === n ? 'primary' : 'neutral'"
              :aria-pressed="target === n"
              block
              @click="target = n"
            />
          </div>
        </UFormField>
        <p class="rounded-2xl px-4 py-3 text-sm text-muted shadow-(--neu-in-sm)">{{ split }}</p>
        <UButton
          type="submit"
          :label="t('blackjack.open.submit', { sol: chipsText(entry) })"
          icon="i-lucide-plus"
          block
          size="lg"
          :loading="busy"
          :disabled="!valid || busy"
        />
      </form>
    </template>
  </UModal>
</template>
