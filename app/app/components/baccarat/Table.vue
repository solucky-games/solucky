<script setup lang="ts">
import { tableSplit } from '@solucky/client';

import { type BaccaratHand, type BaccaratView, isNatural, sideAt, totalOf } from '~/utils/baccarat';
import type { Who } from '~/utils/profile';

/**
 * A baccarat table seen from above: Player's seats round one half of the
 * glass, Banker's round the other, the pot in chips between the two hands.
 * A free seat of an open table is a button that pays the entry for it. A hand dealt while you
 * watch comes off the shoe card by card, face down, then turns in the order
 * it was dealt (Player, Banker, Player, Banker, then the third cards); a
 * player turns their own side's cards with a tap, or they turn by
 * themselves. Then the totals, the winning side lit and what each winner
 * took. A table loaded already dealt shows its hand at once.
 */
const props = defineProps<{
  view: BaccaratView;
  me: string | null;
  /** This wallet can take a seat: connected, not seated, and the game is not paused. */
  canJoin: boolean;
  busy: boolean;
}>();
const emit = defineEmits<{ join: [side: 0 | 1]; deal: [] }>();
const { t } = useI18n();
const sound = useSound();

const NAMES = ['baccarat.player', 'baccarat.banker'] as const;
const mySide = computed(() => sideAt(props.view, props.me));
/** The hand on the felt: the last one dealt, until the next one's seats are sold. */
const hand = computed<BaccaratHand | null>(() => (props.view.status === 'dealt' ? props.view.hand : null));

/** Every card of a hand in the order it is dealt. */
function dealOrder(of: BaccaratHand) {
  const order: { side: 0 | 1; i: number }[] = [0, 1, 0, 1].map((side, k) => ({ side: side as 0 | 1, i: k >> 1 }));
  if (of.player[2]) order.push({ side: 0, i: 2 });
  if (of.banker[2]) order.push({ side: 1, i: 2 });
  return order;
}
const order = computed(() => (hand.value ? dealOrder(hand.value) : []));

/** How far the deal on screen is: cards on the felt, cards face up, and whether the result is said. */
const flown = ref(order.value.length);
const turned = ref(order.value.length);
const settled = ref(!!hand.value);
/** The card waiting for its player's tap. */
const squeezing = ref<number | null>(null);
let tap: (() => void) | null = null;
let run = 0;

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const calm = () => import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches;

async function reveal() {
  const mine = ++run;
  const cards = order.value;
  if (calm()) return;
  flown.value = turned.value = 0;
  settled.value = false;
  for (let k = 0; k < cards.length; k++) {
    await sleep(240);
    if (mine !== run) return;
    flown.value = k + 1;
    sound.play('card');
  }
  await sleep(350);
  for (let k = 0; k < cards.length; k++) {
    // Your side's cards wait for your hand, a moment.
    if (cards[k]!.side === mySide.value) {
      squeezing.value = k;
      await Promise.race([new Promise<void>((done) => (tap = done)), sleep(3_000)]);
      squeezing.value = tap = null;
    } else await sleep(520);
    if (mine !== run) return;
    turned.value = k + 1;
    sound.play('flip');
  }
  await sleep(600);
  if (mine !== run) return;
  settled.value = true;
  if (hands.value.some((side) => side.natural)) sound.play('natural');
  await sleep(350);
  const outcome = hand.value?.outcome;
  if (mySide.value !== null && outcome && outcome !== 'tie')
    sound.play(outcome === (mySide.value ? 'banker' : 'player') ? 'win' : 'bust');
}

// Chips land when someone pays for a seat.
watch(
  () => props.view.seats.flat().filter(Boolean).length,
  (now, before) => now > before && sound.play('chips'),
);

// A hand dealt while the table is on screen is played out; any other change shows the table as it is.
watch(
  () => hand.value?.round,
  (round, before) => {
    if (round !== undefined && before === undefined) return void reveal();
    run++;
    flown.value = turned.value = order.value.length;
    settled.value = !!hand.value;
    squeezing.value = tap = null;
  },
);
onBeforeUnmount(() => run++);

const hands = computed(() =>
  ([0, 1] as const).map((side) => {
    const cards = hand.value ? (side ? hand.value.banker : hand.value.player) : [];
    return {
      side,
      name: t(NAMES[side]),
      cards: cards.map((code, i) => {
        const k = order.value.findIndex((card) => card.side === side && card.i === i);
        return { k, code: k < turned.value ? code : null, on: k < flown.value, squeeze: squeezing.value === k };
      }),
      total: settled.value ? totalOf(cards) : null,
      natural: settled.value && isNatural(cards),
      won: settled.value && hand.value?.outcome === (side ? 'banker' : 'player'),
    };
  }),
);

/** The seats round the glass: Player's on the left half, Banker's on the right, each spread along its arc. */
const seats = computed(() =>
  ([0, 1] as const).flatMap((side) =>
    props.view.seats[side].map((who: Who | null, i: number) => {
      const spread = (i + 1) / (props.view.seats[side].length + 1);
      const angle = ((side ? 65 - spread * 130 : 115 + spread * 130) * Math.PI) / 180;
      return {
        key: `${side}${i}`,
        side,
        who,
        won: !!who && settled.value && hand.value?.outcome === (side ? 'banker' : 'player'),
        style: { '--dx': 51 * Math.cos(angle), '--dy': 51 * Math.sin(angle) },
      };
    }),
  ),
);

const taken = computed(() => props.view.seats.flat().filter(Boolean).length);
const pot = computed(() => (hand.value ? BigInt(hand.value.pot) : BigInt(props.view.entry) * BigInt(taken.value)));
/** A chip for each entry in the pot, until the hand pays it out. */
const chips = computed(() => (settled.value && hand.value ? 0 : taken.value));

const name = (who: Who) => (who.name ? `@${who.name}` : shortAddress(who.a, 4));
const outcome = computed(() => {
  if (!hand.value || !settled.value) return null;
  return t({ player: 'baccarat.playerWins', banker: 'baccarat.bankerWins', tie: 'baccarat.tie' }[hand.value.outcome]);
});
/** What the hand did for you. */
const result = computed(() => {
  if (!hand.value || !settled.value || mySide.value === null) return null;
  const { outcome: o, payout } = hand.value;
  if (o === 'tie') return { tone: 'text-muted', text: t('baccarat.push', { amount: formatSol(BigInt(payout)) }) };
  return o === (mySide.value ? 'banker' : 'player')
    ? { tone: 'text-success', text: t('baccarat.youWon', { amount: formatSol(BigInt(payout)) }) }
    : { tone: 'text-muted', text: t('baccarat.youLost', { amount: formatSol(BigInt(props.view.entry)) }) };
});
const split = computed(() => {
  const { prize, royalty, fee } = tableSplit(10_000n, props.view.feeBps);
  return t('baccarat.split', { prize: Number(prize) / 100, royalty: Number(royalty) / 100, fee: Number(fee) / 100 });
});
const roundLabel = computed(() => {
  const n = Math.min(props.view.round + (hand.value ? 0 : 1), props.view.rounds || Infinity);
  return props.view.rounds ? t('baccarat.round', { n, of: props.view.rounds }) : t('baccarat.roundOpen', { n });
});
</script>

<template>
  <section :aria-label="t('baccarat.table')" data-testid="baccarat-table">
    <div class="px-9 py-8 sm:px-12 sm:py-10">
      <CardsDesk class="aspect-[2/3] sm:aspect-[16/10]" dir="ltr">
        <!-- The shoe the cards leave from. -->
        <div class="shoe" aria-hidden="true" />

        <div class="absolute inset-0 flex flex-col items-center justify-center gap-3 p-[14%] sm:gap-5">
          <p class="kicker text-[0.65rem] text-(--casino-ivory)">
            {{ roundLabel }} · {{ t('baccarat.entry', { amount: formatSol(BigInt(view.entry)) }) }}
          </p>

          <div class="flex w-full flex-col items-center justify-center gap-4 sm:flex-row sm:items-start sm:gap-8">
            <template v-for="side in hands" :key="side.side">
              <div class="flex min-h-24 flex-col items-center gap-2 sm:min-h-32 sm:flex-1">
                <div class="flex items-center gap-2">
                  <span class="kicker text-xs" :class="side.won ? 'text-(--casino-brass)' : 'text-(--casino-ivory)'">
                    {{ side.name }}
                  </span>
                  <span
                    v-if="side.total !== null"
                    class="rise grid size-7 place-items-center rounded-full bg-default font-mono text-sm shadow-(--neu-xs)"
                    :aria-label="t('baccarat.total', { n: side.total })"
                    :data-testid="`baccarat-total-${side.side}`"
                    >{{ side.total }}</span
                  >
                  <span v-if="side.natural" class="rise kicker text-[0.6rem] text-(--casino-brass)">
                    {{ t('baccarat.natural') }}
                  </span>
                </div>
                <ul class="flex gap-1.5 sm:gap-2" :class="{ won: side.won }">
                  <li v-for="(card, c) in side.cards" :key="c" :class="{ 'ms-2.5 rotate-90 sm:ms-3.5': c === 2 }">
                    <component
                      :is="card.squeeze ? 'button' : 'div'"
                      v-if="card.on"
                      class="dealt block w-11 rounded-lg sm:w-16"
                      :class="{ squeeze: card.squeeze }"
                      :type="card.squeeze ? 'button' : undefined"
                      :aria-label="card.squeeze ? t('baccarat.tapToTurn') : undefined"
                      @click="tap?.()"
                    >
                      <CardsCard :card="card.code" />
                    </component>
                  </li>
                </ul>
              </div>
              <!-- The pot, between the hands. -->
              <div v-if="side.side === 0" class="flex flex-col items-center gap-1 sm:pt-8" data-testid="baccarat-pot">
                <div class="flex h-6 items-end justify-center -space-x-2" aria-hidden="true">
                  <span v-for="n in chips" :key="n" class="chip" :style="{ '--n': n }" />
                </div>
                <span class="font-mono text-sm text-(--casino-ivory)">{{
                  t('baccarat.pot', { amount: formatSol(pot) })
                }}</span>
              </div>
            </template>
          </div>

          <p
            v-if="outcome"
            class="rise text-lucky text-2xl font-light sm:text-3xl"
            role="status"
            data-testid="baccarat-outcome"
          >
            {{ outcome }}
          </p>
          <p v-else-if="squeezing !== null" class="text-sm text-(--casino-brass)" role="status">
            {{ t('baccarat.tapToTurn') }}
          </p>
          <template v-else-if="view.status === 'dealing'">
            <p class="text-center text-sm text-(--casino-ivory)" role="status" data-testid="baccarat-status">
              {{ t('baccarat.dealing') }}
            </p>
            <!-- The server deals in seconds; a player's own hand is the way round it. -->
            <UButton
              v-if="mySide !== null"
              :label="t('baccarat.deal')"
              icon="i-lucide-layers"
              color="neutral"
              variant="soft"
              size="xs"
              class="late"
              :disabled="busy"
              @click="emit('deal')"
            />
          </template>
          <p
            v-else-if="view.status === 'open'"
            class="text-center text-sm text-(--casino-ivory)"
            role="status"
            data-testid="baccarat-status"
          >
            {{ t('baccarat.waiting') }}
          </p>
        </div>

        <!-- The seats, on the rail. -->
        <ul>
          <li
            v-for="seat in seats"
            :key="seat.key"
            class="seat"
            :class="{ won: seat.won }"
            :style="seat.style"
            :data-testid="`baccarat-seat-${seat.key}`"
          >
            <UButton
              v-if="!seat.who && canJoin && view.status === 'open'"
              icon="i-lucide-plus"
              color="neutral"
              variant="solid"
              size="sm"
              class="rounded-full shadow-(--neu-sm)"
              :disabled="busy"
              :aria-label="
                t('baccarat.joinSide', { side: t(NAMES[seat.side]!), amount: formatSol(BigInt(view.entry)) })
              "
              @click="emit('join', seat.side as 0 | 1)"
            />
            <span
              v-else-if="seat.who"
              class="plate flex w-16 flex-col items-center gap-0.5 rounded-2xl bg-default px-1.5 py-1 text-[0.65rem] shadow-(--neu-sm)"
              :class="seat.who.a === me ? 'text-primary' : 'text-default'"
            >
              <UAvatar :src="avatarSrc(seat.who)" alt="" size="xs" :ui="{ image: '[image-rendering:pixelated]' }" />
              <bdi class="max-w-full truncate">{{ seat.who.a === me ? t('baccarat.you') : name(seat.who) }}</bdi>
            </span>
            <span
              v-else
              class="grid size-8 place-items-center rounded-full text-(--casino-ivory) opacity-60 shadow-(--neu-in-sm)"
              :aria-label="t('baccarat.freeSeat')"
            >
              <UIcon name="i-lucide-armchair" class="size-4" />
            </span>
          </li>
        </ul>
      </CardsDesk>
    </div>
    <p v-if="result" class="rise text-center text-lg" :class="result.tone" data-testid="baccarat-result">
      {{ result.text }}
    </p>
    <p class="mx-auto mt-3 max-w-xl text-center text-xs text-pretty text-muted">{{ split }}</p>
  </section>
</template>

<style scoped>
.shoe {
  position: absolute;
  top: 3.5%;
  left: 50%;
  width: 3.2rem;
  height: 1.6rem;
  translate: -50% 0;
  border-radius: 0.5rem;
  background: linear-gradient(160deg, var(--casino-wood), var(--casino-wood-deep));
  box-shadow:
    inset 0 1px 0 oklch(100% 0 0 / 0.25),
    0 0.4rem 0.8rem -0.3rem oklch(0% 0 0 / 0.6);
}

/* A seat sits on the rail, at its place round the oval. */
.seat {
  position: absolute;
  left: calc(50% + var(--dx) * 1%);
  top: calc(50% + var(--dy) * 1%);
  translate: -50% -50%;
  transition: scale 0.4s var(--ease-spring);
}

.seat.won {
  scale: 1.12;
}

.seat.won .plate {
  box-shadow: var(--neu-accent);
}

/* A card leaves the shoe for its place. */
.dealt {
  animation: deal 0.45s var(--ease-out-expo) both;
}

@keyframes deal {
  from {
    opacity: 0;
    transform: translate(0, -7rem) rotate(-14deg) scale(0.7);
  }
}

/* Your card, waiting for your hand: it lifts and breathes. */
.squeeze {
  cursor: pointer;
  animation: squeeze 0.9s ease-in-out infinite alternate;
}

@keyframes squeeze {
  to {
    transform: translateY(-0.4rem) rotate(-3deg);
  }
}

/* The winning hand steps forward. */
.won {
  transform: translateY(-0.25rem);
  transition: transform 0.5s var(--ease-spring);
}

.chip {
  width: 1.15rem;
  height: 1.15rem;
  border-radius: 50%;
  background:
    radial-gradient(circle, transparent 42%, var(--casino-ivory) 43% 52%, transparent 53%),
    repeating-conic-gradient(var(--casino-red) 0 30deg, var(--casino-ivory) 30deg 60deg);
  box-shadow:
    0 2px 0 color-mix(in oklab, var(--casino-red) 60%, black),
    0 4px 5px oklch(0% 0 0 / 0.45);
  animation: chip 0.4s var(--ease-spring) both;
  animation-delay: calc(var(--n) * 40ms);
}

@keyframes chip {
  from {
    opacity: 0;
    transform: translateY(-1.2rem);
  }
}

/* The way round a deal that did not come shows only after a while. */
.late {
  animation: late 0.3s 12s both;
}

@keyframes late {
  from {
    opacity: 0;
    visibility: hidden;
  }
}
</style>
