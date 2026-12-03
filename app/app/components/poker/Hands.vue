<script setup lang="ts">
import { POKER_HANDS, type PokerHand } from '~/utils/poker';

/**
 * The hands a poker table has played, the latest first: each one's number,
 * its board, and who took what, with which hand at a showdown.
 */
const props = defineProps<{ hands: readonly PokerHand[]; me: string | null }>();
const { t } = useI18n();

const latest = computed(() => [...props.hands].reverse());
const line = (win: PokerHand['wins'][number]) => {
  const name = win.who?.name ? `@${win.who.name}` : shortAddress(win.a, 4);
  const chips = formatNumber(win.amount);
  return win.cat === null
    ? t('poker.wins', { name, chips })
    : t('poker.winsWith', { name, chips, hand: t(`poker.hands.${POKER_HANDS[win.cat]!}`) });
};
</script>

<template>
  <LotterySurface as="aside" class="p-5 sm:p-6" :aria-label="t('poker.history.title')">
    <h2 class="kicker text-muted">{{ t('poker.history.title') }}</h2>
    <p v-if="!hands.length" class="mt-4 text-sm text-muted">{{ t('poker.history.empty') }}</p>
    <TransitionGroup
      v-else
      tag="ol"
      name="hand"
      class="mt-4 flex max-h-80 flex-col gap-2.5 overflow-y-auto"
      data-testid="poker-hands"
    >
      <li v-for="hand in latest" :key="hand.n" class="rounded-2xl px-4 py-3 shadow-(--neu-in-sm)">
        <div class="flex items-center justify-between gap-3">
          <span class="kicker text-[0.65rem] text-muted">{{ t('poker.hand', { n: hand.n }) }}</span>
          <span class="flex gap-0.5" dir="ltr">
            <CardsCard v-for="card in hand.board" :key="card" :card="card" class="w-5" />
          </span>
        </div>
        <p
          v-for="win in hand.wins"
          :key="win.a"
          class="mt-1 text-xs text-pretty"
          :class="win.a === me ? 'text-primary' : 'text-default'"
        >
          {{ line(win) }}
        </p>
      </li>
    </TransitionGroup>
  </LotterySurface>
</template>

<style scoped>
.hand-enter-active {
  transition:
    transform 0.4s var(--ease-out-expo),
    opacity 0.3s;
}

.hand-enter-from {
  opacity: 0;
  transform: translateY(-0.5rem);
}
</style>
