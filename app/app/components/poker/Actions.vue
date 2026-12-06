<script setup lang="ts">
import type { PokerMove, PokerView } from '~/utils/poker';

/**
 * Your moves at the poker table, on your turn: fold, check or call, and a
 * bet or raise whose size a slider and three shortcuts set, between the
 * least the rules allow and all your chips. Off while someone else moves.
 */
const props = defineProps<{ view: PokerView }>();
const emit = defineEmits<{ act: [move: PokerMove] }>();
const { t } = useI18n();

const me = computed(() => props.view.seats[props.view.you ?? -1] ?? null);
const mine = computed(() => props.view.turn !== null && props.view.turn === props.view.you);
const owed = computed(() => Math.max(0, props.view.toCall - (me.value?.bet ?? 0)));
/** Everything you can put in this round: what you bet already and your stack. */
const all = computed(() => (me.value?.bet ?? 0) + (me.value?.stack ?? 0));
const canRaise = computed(() => props.view.mayRaise && all.value > props.view.toCall);
const least = computed(() => Math.min(props.view.minRaise, all.value));
const to = ref(0);
// Each turn starts from the least raise.
watch(
  [mine, least],
  () => {
    to.value = least.value;
  },
  { immediate: true },
);

const amount = computed(() => Math.min(all.value, Math.max(least.value, Math.round(to.value || 0))));
/** A raise that makes the pot `share` of what it would be once you called. */
const potRaise = (share: number) =>
  Math.min(all.value, Math.max(least.value, props.view.toCall + Math.round((props.view.pot + owed.value) * share)));
const shortcuts = computed(() => [
  { label: t('poker.min'), to: least.value },
  { label: t('poker.halfPot'), to: potRaise(0.5) },
  { label: t('poker.fullPot'), to: potRaise(1) },
  { label: t('poker.allIn'), to: all.value },
]);
const raiseLabel = computed(() => {
  const chips = formatNumber(amount.value);
  if (amount.value === all.value) return t('poker.allInFor', { chips });
  return props.view.toCall === 0 ? t('poker.betOf', { chips }) : t('poker.raiseTo', { chips });
});
const callLabel = computed(() => {
  const chips = formatNumber(Math.min(owed.value, me.value?.stack ?? 0));
  return owed.value >= (me.value?.stack ?? 0) ? t('poker.allInFor', { chips }) : t('poker.call', { chips });
});
</script>

<template>
  <div class="flex flex-col gap-3" :class="{ 'opacity-60': !mine }" data-testid="poker-actions">
    <div v-if="canRaise" class="flex flex-wrap items-center gap-2">
      <USlider
        v-model="to"
        :min="least"
        :max="all"
        :step="1"
        :disabled="!mine || least >= all"
        :aria-label="t('poker.amount')"
        class="min-w-32 flex-1"
      />
      <UInputNumber
        v-model="to"
        :min="least"
        :max="all"
        :step="view.blinds[1]"
        :disabled="!mine"
        :aria-label="t('poker.amount')"
        size="sm"
        class="w-32"
      />
      <div class="flex gap-1.5">
        <UButton
          v-for="shortcut in shortcuts"
          :key="shortcut.label"
          :label="shortcut.label"
          color="neutral"
          variant="soft"
          size="xs"
          :disabled="!mine"
          @click="to = shortcut.to"
        />
      </div>
    </div>
    <div class="grid grid-cols-3 gap-2 sm:gap-3">
      <UButton
        :label="t('poker.fold')"
        color="neutral"
        variant="soft"
        size="lg"
        block
        :disabled="!mine || owed === 0"
        @click="emit('act', { a: 'fold' })"
      />
      <UButton
        v-if="owed === 0"
        :label="t('poker.check')"
        color="neutral"
        variant="soft"
        size="lg"
        block
        :disabled="!mine"
        @click="emit('act', { a: 'check' })"
      />
      <UButton
        v-else
        :label="callLabel"
        color="neutral"
        variant="soft"
        size="lg"
        block
        :disabled="!mine"
        @click="emit('act', { a: 'call' })"
      />
      <UButton
        :label="canRaise ? raiseLabel : t('poker.raise')"
        size="lg"
        block
        :disabled="!mine || !canRaise"
        @click="emit('act', { a: 'raise', to: amount })"
      />
    </div>
  </div>
</template>
