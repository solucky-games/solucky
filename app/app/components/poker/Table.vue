<script setup lang="ts">
/**
 * Poker's table, a mock-up before the game opens: Texas Hold'em, six seats
 * around the glass table, you at the bottom with your two cards face up and
 * the others' face down, the board in the middle (the flop and the turn
 * dealt, the river to come) and the pot. Nothing on it plays yet: the moves
 * under it are off.
 */
const { t } = useI18n();

/** Seat i sits at 90° + 60°·i around the table's ellipse, clockwise from yours at the bottom. */
const SEATS = Array.from({ length: 6 }, (_, i) => {
  const angle = ((90 + 60 * i) * Math.PI) / 180;
  return {
    i,
    style: { left: `${50 + 46 * Math.cos(angle)}%`, top: `${50 + 46 * Math.sin(angle)}%` },
    cards: i === 0 ? ['As', 'Ks'] : [null, null],
  };
});
const BOARD = ['Kh', '7c', '2d', 'Qs', null];
const DEALER = 3;
/** The pot's two piles of chips, in the chips' semantic colors. */
const PILES = [
  ['var(--ui-primary)', 'var(--ui-info)', 'var(--ui-primary)', 'var(--ui-secondary)', 'var(--ui-primary)'],
  ['var(--ui-secondary)', 'var(--ui-success)', 'var(--ui-secondary)'],
];
</script>

<template>
  <section class="mx-auto max-w-5xl p-4 sm:p-8" :aria-label="t('poker.table')">
    <CardsDesk class="aspect-[4/5] sm:aspect-[16/9]">
      <!-- The middle: the pot, then the board. -->
      <div class="absolute inset-0 flex flex-col items-center justify-center gap-3 sm:gap-4" dir="ltr">
        <div class="flex items-end gap-2.5">
          <span class="flex items-end gap-1" aria-hidden="true">
            <span v-for="(pile, p) in PILES" :key="p" class="pile">
              <span v-for="(tone, c) in pile" :key="c" class="chip" :style="{ '--tone': tone, '--c': c }" />
            </span>
          </span>
          <span class="kicker text-[0.65rem] text-(--casino-ivory)">{{ t('poker.pot') }}</span>
        </div>
        <ul class="flex gap-1.5 sm:gap-2.5" :aria-label="t('poker.board')">
          <li v-for="(card, b) in BOARD" :key="b"><CardsCard :card="card" class="w-11 sm:w-16" /></li>
        </ul>
        <p class="kicker text-[0.6rem] text-(--casino-brass) opacity-60" aria-hidden="true">S☉Lucky</p>
      </div>

      <!-- The seats, on the rail. -->
      <div
        v-for="seat in SEATS"
        :key="seat.i"
        class="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5"
        :style="seat.style"
      >
        <div class="relative flex" dir="ltr">
          <CardsCard
            v-for="(card, c) in seat.cards"
            :key="c"
            :card="card"
            class="w-9 sm:w-12"
            :class="c ? '-ms-4 rotate-6 sm:-ms-5' : '-rotate-6'"
          />
          <span
            v-if="seat.i === DEALER"
            class="dealer absolute -end-5 top-1/2 -translate-y-1/2 sm:-end-6"
            role="img"
            :aria-label="t('poker.dealer')"
            >D</span
          >
        </div>
        <span
          class="kicker rounded-full bg-default px-2.5 py-1 text-[0.6rem] whitespace-nowrap shadow-(--neu-xs)"
          :class="seat.i === 0 ? 'text-primary' : 'text-muted'"
        >
          {{ seat.i === 0 ? t('poker.you') : t('poker.seat', { n: seat.i + 1 }) }}
        </span>
      </div>
    </CardsDesk>

    <!-- Your moves, off until the game opens. -->
    <div class="mt-8 flex justify-center gap-3">
      <UButton :label="t('poker.fold')" color="neutral" variant="soft" size="lg" disabled />
      <UButton :label="t('poker.check')" color="neutral" variant="soft" size="lg" disabled />
      <UButton :label="t('poker.raise')" size="lg" disabled />
    </div>
  </section>
</template>

<style scoped>
/* A pile of casino chips, each in its color edged with ivory stripes, like the roulette's. */
.pile {
  position: relative;
  width: 1.6rem;
  height: 2.6rem;
}

.chip {
  position: absolute;
  bottom: calc(var(--c) * 0.3rem);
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
}

/* The dealer button: an ivory disc. */
.dealer {
  display: grid;
  width: 1.25rem;
  aspect-ratio: 1;
  place-items: center;
  border-radius: 9999px;
  background: var(--casino-ivory);
  color: var(--casino-black);
  font-size: 0.6rem;
  font-weight: 800;
  box-shadow: 0 2px 3px oklch(0% 0 0 / 0.55);
}
</style>
