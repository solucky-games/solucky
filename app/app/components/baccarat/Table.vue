<script setup lang="ts">
import { type BaccaratHand, type BaccaratView, isNatural, sideAt, totalOf } from '~/utils/baccarat';
import type { Who } from '~/utils/profile';

/**
 * A baccarat table seen from above, laid out like a casino's: Player's box
 * on the left of the felt, Banker's on the right (stacked on a phone), the
 * pot between them and the shoe at the top. Each box holds its side's hand
 * and its seats; a side that sells this wallet a seat is a button that pays
 * the entry for it. A hand dealt while you watch comes off the shoe card by
 * card, face down, then turns in the order it was dealt (Player, Banker,
 * Player, Banker, then the third cards); a player turns their own side's
 * cards with a tap, or they turn by themselves. Then the totals, the winning
 * box lit, the pot sliding to it and what you took. A table loaded already
 * dealt shows its hand at once. Under the felt, where the hand is: seats,
 * deal, reveal, result.
 */
const props = defineProps<{
  view: BaccaratView;
  me: string | null;
  /** The sides that sell this wallet a seat now. */
  joinable: readonly (0 | 1)[];
  busy: boolean;
}>();
const emit = defineEmits<{ join: [side: 0 | 1]; deal: [] }>();
const { t } = useI18n();
const chipsText = useChipsText();
const sound = useSound();

const NAMES = ['baccarat.player', 'baccarat.banker'] as const;
const PHASES = ['seats', 'deal', 'reveal', 'result'] as const;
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
/** The pot sliding to the winners, once a hand played out on screen. */
const paying = ref(false);
/** The card waiting for its player's tap. */
const squeezing = ref<number | null>(null);
let tap: (() => void) | null = null;
let run = 0;

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const calm = () => import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The table as it is, with no deal played out. */
function showAll() {
  run++;
  flown.value = turned.value = order.value.length;
  settled.value = !!hand.value;
  paying.value = false;
  squeezing.value = tap = null;
}

async function reveal() {
  if (calm()) return showAll();
  const mine = ++run;
  const cards = order.value;
  flown.value = turned.value = 0;
  settled.value = paying.value = false;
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
  settled.value = paying.value = true;
  if (sides.value.some((side) => side.natural)) sound.play('natural');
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
  (round, before) => (round !== undefined && before === undefined ? void reveal() : showAll()),
);
onBeforeUnmount(() => run++);

const sides = computed(() =>
  ([0, 1] as const).map((side) => {
    const cards = hand.value ? (side ? hand.value.banker : hand.value.player) : [];
    // Not while a hand turns: the box is then where your cards wait for your tap.
    const joinable = props.joinable.includes(side) && (!hand.value || settled.value);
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
      seats: props.view.seats[side],
      joinable,
      label: joinable
        ? t('baccarat.joinSide', { side: t(NAMES[side]), amount: chipsText(BigInt(props.view.entry)) })
        : undefined,
    };
  }),
);

const taken = computed(() => props.view.seats.flat().filter(Boolean).length);
const pot = computed(() => (hand.value ? BigInt(hand.value.pot) : BigInt(props.view.entry) * BigInt(taken.value)));
/** A chip for each entry in the pot, until the hand pays it out. */
const chips = computed(() => (settled.value && hand.value && !paying.value ? 0 : taken.value));

const name = (who: Who) => nameOf(who.name, who.a);
const outcome = computed(() => {
  if (!hand.value || !settled.value) return null;
  return t({ player: 'baccarat.playerWins', banker: 'baccarat.bankerWins', tie: 'baccarat.tie' }[hand.value.outcome]);
});
/** What the hand did for you. */
const result = computed(() => {
  if (!hand.value || !settled.value || mySide.value === null) return null;
  const { outcome: o, payout } = hand.value;
  if (o === 'tie') return { tone: 'text-muted', text: t('baccarat.push', { amount: chipsText(BigInt(payout)) }) };
  return o === (mySide.value ? 'banker' : 'player')
    ? { tone: 'text-success', text: t('baccarat.youWon', { amount: chipsText(BigInt(payout)) }) }
    : { tone: 'text-muted', text: t('baccarat.youLost', { amount: chipsText(BigInt(props.view.entry)) }) };
});
const roundLabel = computed(() => {
  const n = Math.min(props.view.round + (hand.value ? 0 : 1), props.view.rounds || Infinity);
  return props.view.rounds ? t('baccarat.round', { n, of: props.view.rounds }) : t('baccarat.roundOpen', { n });
});
/** Where the hand is: its seats sold, its slot awaited, its cards turning, its result. */
const phase = computed(() =>
  props.view.status === 'open' ? 0 : props.view.status === 'dealing' ? 1 : settled.value ? 3 : 2,
);
</script>

<template>
  <section :aria-label="t('baccarat.table')" data-testid="baccarat-table">
    <CardsDesk
      class="felt flex flex-col items-center justify-center gap-4 px-4 pt-14 pb-8 max-sm:rounded-3xl sm:aspect-[16/10] sm:px-[10%] sm:py-[6%]"
      dir="ltr"
    >
      <!-- The shoe the cards leave from. -->
      <div class="shoe" :class="{ busy: view.status === 'dealing' }" aria-hidden="true" />

      <p class="kicker text-[0.65rem] text-(--casino-ivory) opacity-80">
        {{ roundLabel }} · {{ t('baccarat.entry', { amount: chipsText(BigInt(view.entry)) }) }}
      </p>

      <div class="flex w-full flex-col items-stretch gap-3 @xl:flex-row @xl:gap-4">
        <template v-for="side in sides" :key="side.side">
          <div
            class="box relative flex min-w-0 flex-1 flex-col items-center gap-2 p-3 @xl:gap-3"
            :class="{ won: side.won, joinable: side.joinable }"
            :data-testid="`baccarat-side-${side.side}`"
          >
            <!-- The whole box takes a seat on its side. -->
            <button
              v-if="side.joinable"
              type="button"
              class="sit absolute inset-0 z-10 rounded-[inherit]"
              :aria-label="side.label"
              :disabled="busy"
              @click="emit('join', side.side)"
            />
            <span class="flex h-7 items-center gap-2">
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
            </span>

            <ul class="hand flex items-center justify-center gap-1.5">
              <!-- Where the cards land, before a hand. -->
              <template v-if="!side.cards.length">
                <li v-for="n in 2" :key="n" class="slot" aria-hidden="true" />
              </template>
              <li v-for="(card, c) in side.cards" :key="c" :class="{ third: c === 2 }">
                <component
                  :is="card.squeeze ? 'button' : 'div'"
                  v-if="card.on"
                  class="dealt block rounded-lg"
                  :class="{ squeeze: card.squeeze }"
                  :type="card.squeeze ? 'button' : undefined"
                  :aria-label="card.squeeze ? t('baccarat.tapToTurn') : undefined"
                  @click="tap?.()"
                >
                  <CardsCard :card="card.code" />
                </component>
              </li>
            </ul>

            <ul class="flex flex-wrap justify-center gap-1.5">
              <li v-for="(who, i) in side.seats" :key="i" :data-testid="`baccarat-seat-${side.side}${i}`">
                <span
                  v-if="who"
                  class="flex w-11 flex-col items-center gap-0.5 text-[0.6rem]"
                  :class="who.a === me ? 'text-(--casino-brass)' : 'text-(--casino-ivory)'"
                >
                  <UAvatar
                    :src="avatarSrc(who)"
                    alt=""
                    size="sm"
                    class="shadow-(--neu-xs)"
                    :ui="{ image: '[image-rendering:pixelated]' }"
                  />
                  <bdi class="max-w-full truncate">{{ who.a === me ? t('baccarat.you') : name(who) }}</bdi>
                </span>
                <span
                  v-else
                  class="free grid size-8 place-items-center rounded-full"
                  :aria-label="side.joinable ? undefined : t('baccarat.freeSeat')"
                >
                  <UIcon :name="side.joinable ? 'i-lucide-plus' : 'i-lucide-armchair'" class="size-4" />
                </span>
              </li>
            </ul>
          </div>

          <!-- The pot, between the hands. -->
          <div
            v-if="side.side === 0"
            class="flex shrink-0 flex-col items-center gap-1 @xl:w-20 @xl:self-center"
            data-testid="baccarat-pot"
          >
            <div
              class="chips flex h-6 items-end justify-center -space-x-2"
              :class="paying && hand ? `to-${hand.outcome}` : undefined"
              aria-hidden="true"
            >
              <span v-for="n in chips" :key="n" class="chip" :style="{ '--n': n }" />
            </div>
            <span class="font-mono text-sm whitespace-nowrap text-(--casino-ivory)">{{
              t('baccarat.pot', { amount: chipsText(pot) })
            }}</span>
          </div>
        </template>
      </div>

      <div class="flex min-h-12 flex-col items-center justify-center gap-2 text-center">
        <template v-if="outcome">
          <p class="rise text-lucky text-2xl font-light sm:text-3xl" role="status" data-testid="baccarat-outcome">
            {{ outcome }}
          </p>
          <p
            v-if="result"
            class="rise rounded-lg bg-default px-3 py-1 text-sm shadow-(--neu-xs)"
            :class="result.tone"
            data-testid="baccarat-result"
          >
            {{ result.text }}
          </p>
        </template>
        <p v-else-if="squeezing !== null" class="text-sm text-(--casino-brass)" role="status">
          {{ t('baccarat.tapToTurn') }}
        </p>
        <template v-else-if="view.status === 'dealing'">
          <p class="text-sm text-(--casino-ivory)" role="status" data-testid="baccarat-status">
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
          class="text-sm text-(--casino-ivory)"
          role="status"
          data-testid="baccarat-status"
        >
          {{ t('baccarat.waiting') }}
        </p>
      </div>
    </CardsDesk>

    <!-- Where the hand is. -->
    <ol class="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs">
      <li
        v-for="(key, i) in PHASES"
        :key="key"
        class="flex items-center gap-2"
        :class="i === phase ? 'text-default' : 'text-muted'"
        :aria-current="i === phase ? 'step' : undefined"
      >
        <span v-if="i" class="h-px w-5 sm:w-10" :class="i <= phase ? 'bg-primary' : 'bg-accented'" aria-hidden="true" />
        <span
          class="size-2 rounded-full"
          :class="i < phase ? 'bg-primary' : i === phase ? 'now bg-primary' : 'bg-default shadow-(--neu-in-sm)'"
          aria-hidden="true"
        />
        {{ t(`baccarat.phase.${key}`) }}
      </li>
    </ol>
  </section>
</template>

<style scoped>
/* A card's width on this felt: a fraction of the table, within bounds a finger can still tap. */
.felt {
  container-type: inline-size;
  --card: clamp(2.75rem, 7cqw, 4.75rem);
  /* Where the pot slides: sideways to a box beside it, up or down to one above or below it. */
  --pay-x: 0rem;
  --pay-y: 4.5rem;
}

@container (min-width: 36rem) {
  .chips {
    --pay-x: 6rem;
    --pay-y: 0rem;
  }
}

.shoe {
  position: absolute;
  top: 1.25rem;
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

@media (min-width: 40rem) {
  .shoe {
    top: 3.5%;
  }
}

/* The shoe rocks while the slot that deals is awaited. */
.shoe.busy {
  animation: shoe 0.9s ease-in-out infinite alternate;
}

@keyframes shoe {
  to {
    rotate: -4deg;
  }
}

/* A side's box, drawn on the felt in brass: its hand and its seats. */
.box {
  border-radius: calc(var(--ui-radius) * 3);
  background: color-mix(in oklab, var(--casino-felt-deep) 40%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--casino-brass) 45%, transparent);
  transition:
    background 0.3s,
    box-shadow 0.3s,
    transform 0.5s var(--ease-spring);
}

.sit {
  cursor: pointer;
  outline: none;
}

.sit:disabled {
  cursor: progress;
}

.box:has(> .sit:hover:enabled),
.box:has(> .sit:focus-visible) {
  background: color-mix(in oklab, var(--casino-ivory) 9%, transparent);
  box-shadow: inset 0 0 0 1.5px var(--casino-brass);
}

/* The winning box steps forward, its line lit. */
.box.won {
  transform: translateY(-0.25rem);
  box-shadow: inset 0 0 0 2px var(--casino-brass);
}

/* The boxes are this felt's lines: no oval drawn across them. */
.felt::after {
  display: none;
}

/* The cards keep their place before they come, so nothing moves when they land. */
.hand {
  min-height: calc(var(--card) * 1.4);
}

.hand .dealt {
  width: var(--card);
}

.slot {
  width: var(--card);
  aspect-ratio: 5 / 7;
  border-radius: 0.5rem;
  outline: 1px dashed color-mix(in oklab, var(--casino-brass) 35%, transparent);
  outline-offset: -1px;
}

/* The third card lies across, as dealers lay it. */
.hand .third {
  margin-inline: calc(var(--card) * 0.2);
  rotate: 90deg;
}

.free {
  color: var(--casino-ivory);
  opacity: 0.6;
  box-shadow: var(--neu-in-sm);
}

/* A seat for you: a brass token to tap. */
.joinable .free {
  opacity: 1;
  color: var(--casino-black);
  background: var(--casino-brass);
  box-shadow: 0 2px 0 var(--casino-brass-deep);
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

/* The pot goes to the winning box, or back up to everyone on a tie. */
.to-player .chip {
  animation: pay 0.7s var(--ease-out-expo) forwards;
  animation-delay: calc(var(--n) * 50ms);
  --to: calc(var(--pay-x) * -1) calc(var(--pay-y) * -1);
}

.to-banker .chip {
  animation: pay 0.7s var(--ease-out-expo) forwards;
  animation-delay: calc(var(--n) * 50ms);
  --to: var(--pay-x) var(--pay-y);
}

.to-tie .chip {
  animation: pay 0.7s var(--ease-out-expo) forwards;
  animation-delay: calc(var(--n) * 50ms);
  --to: 0 -2rem;
}

@keyframes pay {
  to {
    opacity: 0;
    translate: var(--to);
  }
}

/* The step the hand is at breathes. */
.now {
  animation: now 1.2s ease-in-out infinite alternate;
}

@keyframes now {
  to {
    scale: 1.6;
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
