<script setup lang="ts">
import { flagEmoji } from '@solucky/client';

import { POKER_HANDS, type PokerView } from '~/utils/poker';

/**
 * Poker's table, live (usePoker): Texas Hold'em, two to nine seats around
 * the glass table, yours at the bottom. Each seat shows its player, their
 * stack, their two cards (yours face up, the others' face down until a
 * showdown) and what they bet; the board and the pot are in the middle.
 *
 * It moves as the hand does: cards fly from the middle to each seat when a
 * hand is dealt, the board turns over card by card, bets slide in from their
 * seat and into the pot when the round of betting ends, the mover's time
 * runs around their picture, and a pot floats to its winner, whose five
 * cards rise. A free seat is a button while the table sells chips.
 */
const props = defineProps<{
  view: PokerView;
  /** The mover's time left, from 1 down to 0. */
  clock: number;
  /** Seconds to the first hand, before it. */
  startSeconds: number | null;
  /** The free seats can be taken: the table sells chips and a wallet is here without a seat. */
  canSit: boolean;
}>();
const emit = defineEmits<{ sit: [seat: number] }>();
const { t } = useI18n();

const count = computed(() => props.view.seats.length);
/** Where seat `i` is around the table, 0 at the bottom (yours), then clockwise. */
const placeOf = (i: number) => (i - (props.view.you ?? 0) + count.value) % count.value;

const seats = computed(() =>
  props.view.seats.map((seat, i) => {
    const angle = ((90 + (360 * placeOf(i)) / count.value) * Math.PI) / 180;
    // On the rail: the plates sit on the table's edge, which leaves the felt to the board and the bets.
    const dx = 48 * Math.cos(angle);
    const dy = 49 * Math.sin(angle);
    return {
      i,
      seat,
      place: placeOf(i),
      style: { '--dx': dx, '--dy': dy, '--fx': -dx, '--fy': -dy },
      // The bet lies between the seat and the middle (the stylesheet brings it in).
      bet: { '--dx': dx, '--dy': dy, '--fx': dx, '--fy': dy },
    };
  }),
);

/** A seat's player by name: in the table's sentences yours too, so "wins" reads right in every language. */
const name = (i: number) => {
  const seat = props.view.seats[i];
  if (!seat) return '';
  return seat.who?.name ? `@${seat.who.name}` : shortAddress(seat.a, 4);
};

const wins = computed(() => new Map((props.view.last?.wins ?? []).map((win) => [win.seat, win])));
/** The cards of the winning hands, lifted at a showdown. */
const best = computed(() => new Set((props.view.last?.wins ?? []).flatMap((win) => win.best)));
const showdown = computed(() => best.value.size > 0);
const board = computed(() => Array.from({ length: 5 }, (_, i) => props.view.board[i] ?? null));

const pot = useTween(() => props.view.pot, 600);
/** The pot as piles of chips: more of them as it grows against the big blind. */
const piles = computed(() => {
  const size = Math.min(3, Math.ceil(props.view.pot / (props.view.blinds[1] * 6)));
  const tones = ['var(--ui-primary)', 'var(--ui-secondary)', 'var(--ui-info)'];
  return Array.from({ length: size }, (_, p) => ({ tone: tones[p]!, height: 3 + ((p * 2 + 1) % 3) }));
});

const status = computed(() => {
  const { view } = props;
  if (view.status === 'over') return t('poker.over');
  if (view.status === 'open')
    return props.startSeconds === null ? t('poker.waiting') : t('poker.starting', { n: props.startSeconds });
  if (view.turn !== null)
    return view.turn === view.you ? t('poker.yourTurn') : t('poker.theirTurn', { name: name(view.turn) });
  const win = view.last?.wins[0];
  if (!win) return t('poker.nextHand');
  const chips = formatNumber(win.amount);
  return win.cat === null
    ? t('poker.wins', { name: name(win.seat), chips })
    : t('poker.winsWith', { name: name(win.seat), chips, hand: t(`poker.hands.${POKER_HANDS[win.cat]!}`) });
});

// Your pot: a burst from your seat.
const burst = useTemplateRef<{ fire: (count?: number, ticket?: boolean) => void }>('burst');
watch(
  () => props.view.last,
  (last) => {
    if (last?.wins.some((win) => win.seat === props.view.you)) burst.value?.fire(18, false);
  },
);
</script>

<template>
  <section :aria-label="t('poker.table')">
    <CardsDesk class="aspect-[4/5] sm:aspect-[16/10]">
      <div class="felt absolute inset-0" :class="{ many: count > 6 }">
        <!-- The middle: the pot, the board, what is happening. -->
        <div class="absolute inset-0 flex flex-col items-center justify-center gap-2 sm:gap-3" dir="ltr">
          <div class="flex h-9 items-end gap-2.5">
            <span class="flex items-end gap-1" aria-hidden="true">
              <span v-for="(pile, p) in piles" :key="p" class="pile">
                <span v-for="c in pile.height" :key="c" class="chip" :style="{ '--tone': pile.tone, '--c': c - 1 }" />
              </span>
            </span>
            <span class="kicker text-[0.65rem] text-(--casino-ivory)">
              {{ t('poker.pot') }}
              <span class="readout ms-1 text-sm tabular-nums" data-testid="poker-pot">{{
                formatNumber(Math.round(pot))
              }}</span>
            </span>
          </div>
          <ul class="flex gap-1 sm:gap-2" :aria-label="t('poker.board')">
            <li
              v-for="(card, b) in board"
              :key="`${view.hand}:${b}`"
              class="board-card"
              :class="{ lift: card && best.has(card), dim: showdown && !(card && best.has(card)) }"
              :style="{ '--flip-delay': `${(b < 3 ? b : 0) * 0.14}s` }"
            >
              <CardsCard :card="card" class="w-9 sm:w-14" :class="{ 'opacity-25': !card && view.street === null }" />
            </li>
          </ul>
          <p
            class="max-w-[56%] text-center text-xs text-balance text-(--casino-ivory) sm:text-sm"
            aria-live="polite"
            data-testid="poker-status"
          >
            {{ status }}
          </p>
        </div>

        <!-- What each seat bet in this round, between it and the pot. -->
        <template v-for="spot in seats" :key="`bet${spot.i}`">
          <Transition name="bet">
            <span
              v-if="spot.seat && spot.seat.bet > 0"
              class="bet absolute z-10 -translate-x-1/2 -translate-y-1/2"
              :style="spot.bet"
              dir="ltr"
            >
              <span class="chip-flat" aria-hidden="true" />
              <span class="tabular-nums">{{ formatNumber(spot.seat.bet) }}</span>
            </span>
          </Transition>
        </template>

        <!-- The seats, on the rail. -->
        <div
          v-for="spot in seats"
          :key="spot.i"
          class="seat absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
          :class="{
            turn: view.turn === spot.i,
            out: spot.seat && (spot.seat.folded || (spot.seat.stack === 0 && !spot.seat.cards.length)),
            won: wins.has(spot.i),
          }"
          :style="{ ...spot.style, '--p': view.turn === spot.i ? clock : 0 }"
          :data-testid="`poker-seat-${spot.i}`"
        >
          <template v-if="spot.seat">
            <div
              class="relative -mb-1.5 flex items-end"
              :class="spot.i === view.you ? 'h-12 sm:h-16' : 'h-9 sm:h-12'"
              dir="ltr"
            >
              <span
                v-for="(card, c) in spot.seat.cards"
                :key="`${view.hand}:${c}`"
                class="dealt"
                :class="[c ? '-ms-3.5 rotate-6 sm:-ms-4' : '-rotate-6', { lift: card && best.has(card) }]"
                :style="{ '--n': spot.place * 2 + c }"
              >
                <CardsCard :card="card" :class="spot.i === view.you ? 'w-9 sm:w-12' : 'w-7 sm:w-9'" />
              </span>
              <span
                v-if="view.button === spot.i && view.status !== 'open'"
                class="dealer absolute -end-5 bottom-0 sm:-end-6"
                role="img"
                :aria-label="t('poker.dealer')"
                >D</span
              >
              <span
                v-if="wins.has(spot.i)"
                :key="view.hand"
                class="gain readout text-sm text-success"
                aria-hidden="true"
              >
                +{{ formatNumber(wins.get(spot.i)!.amount) }}
              </span>
            </div>
            <div
              class="plate relative flex items-center gap-1.5 rounded-full bg-default py-1 ps-1 pe-2.5 shadow-(--neu-xs)"
            >
              <span class="ring-clock">
                <UAvatar
                  :src="avatarSrc(spot.seat.who ?? { a: spot.seat.a, av: null })"
                  alt=""
                  size="xs"
                  :ui="{ image: '[image-rendering:pixelated]' }"
                />
              </span>
              <span class="flex min-w-0 flex-col leading-tight">
                <span
                  class="max-w-20 truncate text-[0.65rem] font-medium sm:max-w-24 sm:text-xs"
                  :class="spot.i === view.you ? 'text-primary' : 'who text-default'"
                >
                  {{ flagEmoji(spot.seat.cc) }} <bdi>{{ spot.i === view.you ? t('poker.you') : name(spot.i) }}</bdi>
                </span>
                <span class="text-[0.65rem] text-muted tabular-nums sm:text-xs">
                  <template v-if="spot.seat.stack === 0 && spot.seat.cards.length && !spot.seat.folded">{{
                    t('poker.allIn')
                  }}</template>
                  <template v-else-if="spot.seat.stack === 0">{{ t('poker.out') }}</template>
                  <template v-else-if="spot.seat.folded">{{ t('poker.folded') }}</template>
                  <template v-else-if="spot.seat.away">{{ t('poker.away') }}</template>
                  <template v-else>{{ formatNumber(spot.seat.stack) }}</template>
                </span>
              </span>
            </div>
            <LotteryBurst v-if="spot.i === view.you" ref="burst" />
          </template>
          <UButton
            v-else-if="canSit"
            :label="t('poker.sit')"
            :aria-label="t('poker.sitAt', { n: spot.i + 1 })"
            icon="i-lucide-plus"
            size="xs"
            class="rounded-full"
            @click="emit('sit', spot.i)"
          />
          <span v-else class="free" role="img" :aria-label="t('poker.empty')" />
        </div>
      </div>
    </CardsDesk>
  </section>
</template>

<style scoped>
/* The table measures its own flights: cards and chips travel in its units. */
.felt {
  container-type: size;
  /* How far out the seats are, of the way to the table's sides: a phone keeps the plates on screen. */
  --rx: 1;
}

.seat {
  left: calc(50% + var(--dx) * var(--rx) * 1%);
  top: calc(50% + var(--dy) * 1%);
}

@media (width < 40rem) {
  .felt {
    --rx: 0.9;
  }
}

/* A pile of casino chips, each in its color edged with ivory stripes, like the roulette's. */
.pile {
  position: relative;
  width: 1.4rem;
  height: 2.2rem;
}

.chip {
  position: absolute;
  bottom: calc(var(--c) * 0.28rem);
  left: 0;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 9999px;
  background:
    radial-gradient(circle, var(--tone) 0 42%, transparent 43%),
    repeating-conic-gradient(var(--tone) 0 22.5deg, var(--casino-ivory) 22.5deg 45deg);
  box-shadow:
    0 2px 3px oklch(0% 0 0 / 0.55),
    inset 0 0 0 1px oklch(0% 0 0 / 0.25);
  animation: stack 0.35s var(--ease-spring) both;
  animation-delay: calc(var(--c) * 40ms);
}

@keyframes stack {
  from {
    opacity: 0;
    transform: translateY(-0.8rem);
  }
}

/* A bet: one chip and its amount, on the glass. */
.bet {
  left: calc(50% + var(--dx) * var(--rx) * 0.64 * 1%);
  top: calc(50% + var(--dy) * 0.6 * 1%);
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.1rem 0.5rem 0.1rem 0.15rem;
  border-radius: 9999px;
  background: oklch(0% 0 0 / 0.35);
  color: var(--casino-ivory);
  font-size: 0.7rem;
  font-weight: 600;
  white-space: nowrap;
}

.chip-flat {
  width: 0.95rem;
  aspect-ratio: 1;
  border-radius: 9999px;
  background:
    radial-gradient(circle, var(--ui-primary) 0 42%, transparent 43%),
    repeating-conic-gradient(var(--ui-primary) 0 22.5deg, var(--casino-ivory) 22.5deg 45deg);
  box-shadow: 0 1px 2px oklch(0% 0 0 / 0.55);
}

/* In from its seat, out into the pot. */
.bet-enter-active {
  transition:
    transform 0.4s var(--ease-spring),
    opacity 0.25s ease-out;
}

.bet-leave-active {
  transition:
    transform 0.45s var(--ease-out-expo),
    opacity 0.45s ease-in;
}

.bet-enter-from {
  opacity: 0;
  transform: translate(calc(-50% + var(--fx) * 0.4cqw), calc(-50% + var(--fy) * 0.4cqh)) scale(0.6);
}

.bet-leave-to {
  opacity: 0;
  transform: translate(calc(-50% - var(--fx) * 0.5cqw), calc(-50% - var(--fy) * 0.5cqh)) scale(0.6);
}

/* A card dealt: from the middle of the table to its seat, one after another round the table. */
.dealt {
  display: block;
  transition: translate 0.4s var(--ease-spring);
  animation: deal 0.5s var(--ease-out-expo) both;
  animation-delay: calc(var(--n) * 70ms);
}

@keyframes deal {
  from {
    opacity: 0;
    transform: translate(calc(var(--fx) * 1cqw), calc(var(--fy) * 1cqh)) rotate(-120deg) scale(0.5);
  }
}

/* The board: each card lands, then turns. */
.board-card {
  transition:
    translate 0.4s var(--ease-spring),
    opacity 0.4s;
}

/* The winning five rise; the rest of the board steps back. */
.lift {
  translate: 0 -18%;
}

.dim {
  opacity: 0.55;
}

.seat {
  gap: 0.25rem;
  transition: opacity 0.3s;
}

.seat.out {
  opacity: 0.5;
}

.seat.turn .plate {
  box-shadow: var(--neu-accent);
}

.seat.won .plate {
  animation: won 1.2s var(--ease-spring);
}

@keyframes won {
  30% {
    transform: scale(1.12);
  }
}

/* The mover's time: a line running down around their picture. */
.ring-clock {
  display: grid;
  padding: 2px;
  border-radius: 9999px;
  background: conic-gradient(var(--ui-primary) calc(var(--p) * 360deg), transparent 0);
  transition: background 0.25s linear;
}

/* A pot on its way to the winner. */
.gain {
  position: absolute;
  inset-inline: 0;
  top: -0.5rem;
  text-align: center;
  white-space: nowrap;
  text-shadow: 0 1px 2px oklch(0% 0 0 / 0.6);
  animation: gain 2.6s ease-out forwards;
}

@keyframes gain {
  0% {
    opacity: 0;
    transform: translate(calc(var(--fx) * 0.5cqw), calc(var(--fy) * 0.5cqh)) scale(0.7);
  }
  25% {
    opacity: 1;
    transform: none;
  }
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-1.25rem);
  }
}

/* The dealer button: an ivory disc. */
.dealer {
  display: grid;
  width: 1.15rem;
  aspect-ratio: 1;
  place-items: center;
  border-radius: 9999px;
  background: var(--casino-ivory);
  color: var(--casino-black);
  font-size: 0.55rem;
  font-weight: 800;
  box-shadow: 0 2px 3px oklch(0% 0 0 / 0.55);
}

/* A free seat nobody can take now: a mark on the rail. */
.free {
  width: 1.75rem;
  aspect-ratio: 1;
  border-radius: 9999px;
  background: oklch(0% 0 0 / 0.18);
  box-shadow: inset 0 1px 3px oklch(0% 0 0 / 0.5);
}

/* Seven seats or more, on a phone: a plate is a picture and a stack, so nine fit round the table. */
@media (width < 40rem) {
  .felt.many .plate {
    padding-inline-end: 0.4rem;
  }

  .felt.many .who {
    display: none;
  }
}
</style>
