<script setup lang="ts">
import { flagEmoji } from '@solucky/client';

import { type BlackjackView, sideOfSeat } from '~/utils/blackjack';

/**
 * A blackjack table, live (useBlackjack), seen from above: two sides of 1
 * to 3 seats facing each other across the glass, yours at the bottom. Each
 * seat shows its player and their cards (the second face down to the others
 * until the hand ends); the middle holds the pot, the hands each side has
 * won, and what is happening.
 *
 * It moves as the hand does: cards fly from the shoe to each seat, a hidden
 * card turns over when the hand ends, the mover's time runs around their
 * picture, a hand over 21 drops, and the side that wins a hand lights up.
 * A free seat is a button while the table takes players. `mini` is the same
 * table as the room's floor shows it: smaller, with nothing to press.
 */
const props = defineProps<{
  view: BlackjackView;
  /** The mover's time left, from 1 down to 0. */
  clock?: number;
  /** The free seats can be taken: the table is open and a wallet is here without a seat. */
  canSit?: boolean;
  mini?: boolean;
}>();
const emit = defineEmits<{ sit: [seat: number] }>();
const { t } = useI18n();
const chipsText = useChipsText();

const sides = computed(() => props.view.terms.sides);
/** The side at the bottom: yours, or the first for a spectator. */
const near = computed(() => (props.view.you === null ? 0 : sideOfSeat(props.view.you, sides.value)));
const sideName = (side: 0 | 1) => t(side === 0 ? 'blackjack.sideA' : 'blackjack.sideB');

/** Where the shoe is, in the table's units from its middle. */
const SHOE = { x: 36, y: 0 };
const seats = computed(() =>
  props.view.seats.map((seat, i) => {
    const side = sideOfSeat(i, sides.value);
    const count = sides.value[side];
    const at = side === 0 ? i : i - sides.value[0];
    // Spread along the side's rail, the outer seats a little nearer the middle: the table is an oval.
    const dx = (at - (count - 1) / 2) * (count === 3 ? 30 : 34) * (side === near.value ? 1 : -1);
    const dy = (side === near.value ? 1 : -1) * (36 - Math.abs(dx) * 0.2);
    return { i, seat, side, style: { '--dx': dx, '--dy': dy, '--fx': SHOE.x - dx, '--fy': SHOE.y - dy } };
  }),
);

const name = (i: number) => {
  const seat = props.view.seats[i];
  if (!seat) return '';
  return nameOf(seat.who?.name, seat.a);
};
const seated = computed(() => props.view.seats.filter(Boolean).length);
const entry = computed(() => chipsText(BigInt(props.view.terms.entry)));
const pot = computed(() => BigInt(props.view.terms.entry) * BigInt(seated.value));

const status = computed(() => {
  const { view } = props;
  if (view.winner !== null) return t('blackjack.over', { side: sideName(view.winner) });
  if (view.status === 'open')
    return seated.value === view.seats.length
      ? t('blackjack.starting')
      : t('blackjack.waiting', { n: seated.value, seats: view.seats.length });
  if (view.turn !== null)
    return view.turn === view.you ? t('blackjack.yourTurn') : t('blackjack.theirTurn', { name: name(view.turn) });
  if (!view.last) return '';
  return view.last.side === null ? t('blackjack.push') : t('blackjack.handWon', { side: sideName(view.last.side) });
});

/** The side a finished hand (or the table) went to. */
const lit = computed(() => props.view.winner ?? (props.view.turn === null ? (props.view.last?.side ?? null) : null));

// Your side takes a hand: a burst from your seat.
const burst = useTemplateRef<{ fire: (count?: number, ticket?: boolean) => void }[]>('burst');
watch(
  () => props.view.last,
  (last) => {
    if (last && last.side !== null && props.view.you !== null && last.side === near.value)
      burst.value?.[0]?.fire(18, false);
  },
);
</script>

<template>
  <section :aria-label="mini ? undefined : t('blackjack.table')" :class="{ mini }">
    <CardsDesk class="aspect-[4/5] sm:aspect-[16/10]" :class="{ 'aspect-[16/10]!': mini }">
      <div class="felt absolute inset-0">
        <!-- The shoe the cards come from. -->
        <span class="shoe" aria-hidden="true"><CardsCard :card="null" /></span>

        <!-- The middle: each side's hands won, the pot, what is happening. -->
        <div class="absolute inset-0 flex flex-col items-center justify-center gap-1.5 sm:gap-2.5" dir="ltr">
          <div class="flex items-center gap-3">
            <span
              v-for="side in [near === 0 ? 1 : 0, near] as const"
              :key="side"
              class="score"
              :class="{ lit: lit === side }"
              role="img"
              :aria-label="`${sideName(side)}: ${view.score[side]}/${view.terms.target}`"
              :data-testid="`blackjack-score-${side}`"
            >
              <span class="kicker text-[0.6rem]">{{ side === 0 ? 'A' : 'B' }}</span>
              <span v-for="n in view.terms.target" :key="n" class="pip" :class="{ on: n <= view.score[side] }" />
            </span>
          </div>
          <p class="kicker text-[0.65rem] text-(--casino-ivory)">
            <span class="readout text-sm tabular-nums" data-testid="blackjack-pot"
              ><ChipsGlyph class="me-0.5" />{{ formatNumber(pot) }}</span
            >
          </p>
          <p
            v-if="!mini"
            class="min-h-5 max-w-[56%] text-center text-xs text-balance text-(--casino-ivory) sm:text-sm"
            aria-live="polite"
            data-testid="blackjack-status"
          >
            {{ status }}
          </p>
        </div>

        <!-- The seats, on the rail. -->
        <div
          v-for="spot in seats"
          :key="spot.i"
          class="seat absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
          :class="{
            turn: view.turn === spot.i,
            out: spot.seat?.bust || (lit !== null && lit !== spot.side),
            won: lit === spot.side,
            far: spot.side !== near,
          }"
          :style="{ ...spot.style, '--p': view.turn === spot.i ? (clock ?? 1) : 0 }"
          :data-testid="mini ? undefined : `blackjack-seat-${spot.i}`"
        >
          <template v-if="spot.seat">
            <ul class="hand flex" dir="ltr" :aria-label="name(spot.i)">
              <li
                v-for="(card, c) in spot.seat.cards"
                :key="`${view.hand}:${c}`"
                class="dealt"
                :class="{ fallen: spot.seat.bust }"
                :style="{
                  '--n': c < 2 ? c * view.seats.length + spot.i : 0,
                  '--tilt': `${(c - (spot.seat.cards.length - 1) / 2) * 5}deg`,
                }"
              >
                <CardsCard :card="card" class="card" :class="{ mine: spot.i === view.you }" />
              </li>
              <li
                v-if="spot.seat.total !== null && !mini"
                class="total readout tabular-nums"
                :class="{ over: spot.seat.bust }"
              >
                {{ spot.seat.total }}
              </li>
            </ul>
            <div
              class="plate relative flex items-center gap-1.5 rounded-full bg-default py-1 ps-1 pe-2.5 shadow-(--neu-xs)"
            >
              <span class="ring-clock">
                <UAvatar
                  :src="avatarSrc(spot.seat.who ?? { a: spot.seat.a, av: null })"
                  alt=""
                  :size="mini ? '3xs' : 'xs'"
                  :ui="{ image: '[image-rendering:pixelated]' }"
                />
              </span>
              <span v-if="!mini" class="flex min-w-0 flex-col leading-tight">
                <span
                  class="max-w-20 truncate text-[0.65rem] font-medium sm:max-w-24 sm:text-xs"
                  :class="spot.i === view.you ? 'text-primary' : 'text-default'"
                >
                  {{ flagEmoji(spot.seat.who?.cc ?? null) }}
                  <bdi>{{ spot.i === view.you ? t('blackjack.you') : name(spot.i) }}</bdi>
                </span>
                <span v-if="spot.seat.bust || spot.seat.stood" class="text-[0.65rem] text-muted sm:text-xs">
                  {{ spot.seat.bust ? t('blackjack.bust') : t('blackjack.stood') }}
                </span>
              </span>
            </div>
            <LotteryBurst v-if="spot.i === view.you" ref="burst" />
          </template>
          <UButton
            v-else-if="canSit && !mini"
            :label="t('blackjack.sit')"
            :aria-label="t('blackjack.sitAt', { n: spot.i + 1, sol: entry })"
            icon="i-lucide-plus"
            size="xs"
            class="free-seat rounded-full"
            @click="emit('sit', spot.i)"
          />
          <span
            v-else
            class="free"
            :class="{ open: view.status === 'open' }"
            role="img"
            :aria-label="t('blackjack.empty')"
          />
        </div>
      </div>
    </CardsDesk>
  </section>
</template>

<style scoped>
/* The table measures its own flights: cards travel in its units. */
.felt {
  container-type: size;
}

.seat {
  left: calc(50% + var(--dx) * 1%);
  top: calc(50% + var(--dy) * 1%);
  gap: 0.3rem;
  transition: opacity 0.4s;
}

/* The far side reads from the middle out: its cards towards the pot, its plate on the rail. */
.seat.far {
  flex-direction: column-reverse;
}

.seat.out {
  opacity: 0.55;
}

.card {
  width: 2.25rem;
}

.card.mine {
  width: 2.9rem;
}

@media (width >= 40rem) {
  .card {
    width: 3.25rem;
  }

  .card.mine {
    width: 4.25rem;
  }
}

.mini .card {
  width: 1.15rem;
}

.mini .plate {
  padding: 0.1rem;
}

.mini .seat {
  gap: 0.1rem;
}

/* A hand: its cards fanned, each over the one before. */
.hand {
  align-items: flex-end;
}

.dealt {
  rotate: var(--tilt);
  transition:
    rotate 0.4s var(--ease-spring),
    translate 0.5s var(--ease-out-expo),
    opacity 0.5s;
  animation: deal 0.55s var(--ease-out-expo) both;
  animation-delay: calc(var(--n) * 90ms);
}

.dealt + .dealt {
  margin-inline-start: -1.1rem;
}

@media (width >= 40rem) {
  .dealt + .dealt {
    margin-inline-start: -1.6rem;
  }
}

.mini .dealt + .dealt {
  margin-inline-start: -0.55rem;
}

/* A card dealt: out of the shoe, spinning flat across the glass to its seat. */
@keyframes deal {
  from {
    opacity: 0;
    transform: translate(calc(var(--fx) * 1cqw), calc(var(--fy) * 1cqh)) rotate(160deg) scale(0.6);
  }

  30% {
    opacity: 1;
  }
}

/* Over 21: the hand drops and dims. */
.dealt.fallen {
  translate: 0 18%;
  opacity: 0.7;
}

.total {
  align-self: center;
  margin-inline-start: 0.4rem;
  padding: 0.05rem 0.45rem;
  border-radius: 9999px;
  background: oklch(0% 0 0 / 0.4);
  color: var(--casino-ivory);
  font-size: 0.75rem;
}

.total.over {
  color: var(--ui-error);
}

.seat.turn .plate {
  box-shadow: var(--neu-accent);
}

.seat.won .plate {
  animation: won 1.2s var(--ease-spring);
}

.seat.won .dealt {
  translate: 0 -10%;
}

@keyframes won {
  30% {
    transform: scale(1.14);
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

/* The shoe: a short stack of backs at the table's side. */
.shoe {
  position: absolute;
  left: 86%;
  top: 50%;
  width: 7cqw;
  max-width: 3rem;
  translate: -50% -50%;
  rotate: 90deg;
  filter: drop-shadow(0 3px 0 oklch(0% 0 0 / 0.35)) drop-shadow(0 6px 0 oklch(0% 0 0 / 0.2));
}

/* Hands won: a lamp for each one a side needs. */
.score {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.55rem;
  border-radius: 9999px;
  background: oklch(0% 0 0 / 0.3);
  color: var(--casino-ivory);
  transition: background 0.4s;
}

.score.lit {
  background: color-mix(in oklab, var(--casino-brass) 55%, transparent);
}

.pip {
  width: 0.5rem;
  aspect-ratio: 1;
  border-radius: 9999px;
  background: oklch(0% 0 0 / 0.45);
  box-shadow: inset 0 1px 2px oklch(0% 0 0 / 0.6);
  transition: background 0.4s var(--ease-spring);
}

.pip.on {
  background: var(--casino-brass);
  box-shadow: 0 0 0 1px oklch(100% 0 0 / 0.35);
}

.mini .score {
  gap: 0.2rem;
  padding: 0.1rem 0.35rem;
}

.mini .pip {
  width: 0.3rem;
}

/* A free seat: a mark on the rail, breathing while the table takes players. */
.free {
  width: 1.75rem;
  aspect-ratio: 1;
  border-radius: 9999px;
  background: oklch(0% 0 0 / 0.18);
  box-shadow: inset 0 1px 3px oklch(0% 0 0 / 0.5);
}

.mini .free {
  width: 1rem;
}

.free.open,
.free-seat {
  animation: var(--animate-breathe);
}
</style>
