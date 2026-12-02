<script setup lang="ts">
import type { Account, Address } from '@solana/kit';
import { cardCode, handTotal, NO_CARD, Outcome, Side, sideOf, type Table, TableStatus } from '@solucky/client';

/**
 * A baccarat hand on the glass table: the Player's cards and the Banker's,
 * face down until the deal, then turned in the order they were dealt (Player,
 * Banker, Player, Banker, then the third cards), with each hand's total and
 * the outcome. The side you back is marked, and what you won or got back is
 * said under it. Once the pinned slot passes, either player (or anyone) can
 * deal it.
 */
const props = defineProps<{ table: Account<Table>; me: Address | null; dealable: boolean; busy: boolean }>();
const emit = defineEmits<{ deal: [] }>();
const { t } = useI18n();

const data = computed(() => props.table.data);
const dealt = computed(() => data.value.status === TableStatus.Dealt);
/**
 * The cards face up. A deal seen here turns them a frame after they mount
 * (a third card mounts face down too), one after another, and the outcome
 * waits for the last one; a table loaded already dealt shows them at once.
 */
const turned = ref(dealt.value);
const watched = ref(false);
watch(dealt, (now) => {
  turned.value = false;
  watched.value = now;
  if (now) requestAnimationFrame(() => requestAnimationFrame(() => (turned.value = true)));
});
/** Seconds between two cards turning. */
const FLIP_GAP = 0.35;
const mySide = computed(() => (props.me ? sideOf(data.value, props.me) : null));

/** Deal order of each card: P1 B1 P2 B2, then the Player's third, then the Banker's. */
const ORDER = { [Side.Player]: [0, 2, 4], [Side.Banker]: [1, 3, 5] } as const;

const hands = computed(() =>
  ([Side.Player, Side.Banker] as const).map((side) => {
    const cards = side === Side.Player ? data.value.playerCards : data.value.bankerCards;
    const drawn = Array.from(cards).filter((card, i) => i < 2 || card !== NO_CARD);
    return {
      side,
      name: t(side === Side.Player ? 'baccarat.player' : 'baccarat.banker'),
      cards: drawn.map((card, i) => ({
        code: turned.value ? cardCode(card) : null,
        // A Banker's third card comes after the Player's, if the Player drew one.
        order: i === 2 && side === Side.Banker && data.value.playerCards[2] === NO_CARD ? 4 : ORDER[side][i]!,
      })),
      total: dealt.value ? handTotal(cards) : null,
      won: dealt.value && data.value.outcome === (side === Side.Player ? Outcome.Player : Outcome.Banker),
      mine: mySide.value === side,
    };
  }),
);

/** `.rise` waits `--rise` × 80 ms: until the last card has turned (each turn takes 0.5 s). */
const revealAfter = computed(() => {
  const last = Math.max(...hands.value.flatMap((hand) => hand.cards.map((card) => card.order)));
  const ms = (last * FLIP_GAP + 0.5) * 1000;
  return { '--rise': Math.ceil(ms / 80), transitionDelay: watched.value ? `${ms}ms` : undefined };
});

const outcome = computed(() => {
  if (!dealt.value) return null;
  if (data.value.outcome === Outcome.Tie) return t('baccarat.tie');
  return t(data.value.outcome === Outcome.Player ? 'baccarat.playerWins' : 'baccarat.bankerWins');
});

/** What the deal did for you: the pot less the take, nothing, or your stake back. */
const result = computed(() => {
  if (!dealt.value || mySide.value === null) return null;
  const { outcome: o, payout, stake } = data.value;
  if (o === Outcome.Tie) return { tone: 'text-muted', text: t('baccarat.push', { amount: formatSol(stake) }) };
  const won = o === (mySide.value === Side.Player ? Outcome.Player : Outcome.Banker);
  return won
    ? { tone: 'text-success', text: t('baccarat.youWon', { amount: formatSol(payout) }) }
    : { tone: 'text-muted', text: t('baccarat.youLost', { amount: formatSol(stake) }) };
});
</script>

<template>
  <section :aria-label="t('baccarat.table')">
    <CardsDesk class="aspect-[4/5] sm:aspect-[16/9]">
      <div class="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 sm:gap-6">
        <p class="kicker text-[0.65rem] text-(--casino-ivory)">
          {{ t('baccarat.stakes', { amount: formatSol(data.stake) }) }}
        </p>
        <div class="flex w-full flex-col items-center justify-center gap-5 sm:flex-row sm:items-start sm:gap-12">
          <div v-for="hand in hands" :key="hand.side" class="flex flex-col items-center gap-2.5">
            <div class="flex items-center gap-2">
              <span
                class="kicker text-xs transition-colors"
                :class="hand.won && turned ? 'text-(--casino-brass)' : 'text-(--casino-ivory)'"
                :style="revealAfter"
              >
                {{ hand.name }}
              </span>
              <span
                v-if="hand.total !== null && turned"
                class="grid size-7 place-items-center rounded-full bg-default font-mono text-sm shadow-(--neu-xs)"
                :class="{ rise: watched }"
                :style="revealAfter"
                :aria-label="t('baccarat.total', { n: hand.total })"
                >{{ hand.total }}</span
              >
            </div>
            <ul class="flex gap-1.5 sm:gap-2" dir="ltr">
              <li v-for="(card, c) in hand.cards" :key="c" :class="{ 'ms-2.5 rotate-90 sm:ms-3.5': c === 2 }">
                <CardsCard
                  :card="card.code"
                  class="w-12 sm:w-16"
                  :style="{ '--flip-delay': `${card.order * FLIP_GAP}s` }"
                />
              </li>
            </ul>
            <span
              v-if="hand.mine"
              class="kicker rounded-full bg-default px-2.5 py-1 text-[0.6rem] text-primary shadow-(--neu-xs)"
            >
              {{ t('baccarat.you') }}
            </span>
          </div>
        </div>
        <p
          v-if="outcome && turned"
          class="text-lucky text-2xl font-light sm:text-3xl"
          :class="{ rise: watched }"
          :style="revealAfter"
          role="status"
        >
          {{ outcome }}
        </p>
        <template v-else-if="data.status === TableStatus.Joined">
          <UButton
            v-if="props.dealable"
            :label="t('baccarat.deal')"
            icon="i-lucide-layers"
            size="lg"
            :loading="props.busy"
            :disabled="props.busy"
            @click="emit('deal')"
          />
          <p v-else class="text-center text-sm text-(--casino-ivory)" role="status">
            {{ t('baccarat.waitingSlot', { slot: String(data.targetSlot) }) }}
          </p>
        </template>
        <p v-else-if="data.status === TableStatus.Open" class="text-center text-sm text-(--casino-ivory)" role="status">
          {{ t('baccarat.waiting') }}
        </p>
      </div>
    </CardsDesk>
    <p
      v-if="result && turned"
      class="mt-4 text-center text-lg"
      :class="[result.tone, { rise: watched }]"
      :style="revealAfter"
    >
      {{ result.text }}
    </p>
  </section>
</template>
