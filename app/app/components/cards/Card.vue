<script setup lang="ts">
/**
 * A playing card, the same at every card game's table (poker, blackjack,
 * baccarat): `card` in two letters, its rank then its suit (`'As'` the ace of
 * spades, `'Td'` the ten of diamonds), or null for its back. It is a slab of
 * glass: frosted ivory with its rank and suit set inside, a red glass back
 * etched with a brass lattice, a bevelled edge with some thickness, and a
 * glint that follows the pointer as the card leans towards it. A back turned
 * face up flips over. It takes the width its table gives it, and its height
 * from that.
 */
const props = defineProps<{ card: string | null }>();
const { t } = useI18n();

const PIPS: Record<string, string> = { s: '♠', h: '♥', d: '♦', c: '♣' };

const face = computed(() => {
  const [rank, suit] = props.card ?? '';
  if (!rank || !suit || !PIPS[suit]) return null;
  return {
    rank: rank === 'T' ? '10' : rank,
    pip: PIPS[suit],
    red: suit === 'h' || suit === 'd',
    label: t('cards.card', { rank: t(`cards.ranks.${rank}`), suit: t(`cards.suits.${suit}`) }),
  };
});

/** Where the pointer is over the card, from -1 to 1 each way: the card leans to it and its glint moves. */
function lean(event: PointerEvent) {
  const el = event.currentTarget as HTMLElement;
  const box = el.getBoundingClientRect();
  el.style.setProperty('--lx', String(((event.clientX - box.left) / box.width) * 2 - 1));
  el.style.setProperty('--ly', String(((event.clientY - box.top) / box.height) * 2 - 1));
}
function rest(event: PointerEvent) {
  const el = event.currentTarget as HTMLElement;
  el.style.removeProperty('--lx');
  el.style.removeProperty('--ly');
}
</script>

<template>
  <div
    class="card @container"
    role="img"
    :aria-label="face?.label ?? t('cards.down')"
    dir="ltr"
    @pointermove="lean"
    @pointerleave="rest"
  >
    <div class="lean" aria-hidden="true">
      <div class="turn" :class="{ down: !face }">
        <div class="side front" :class="{ red: face?.red }">
          <template v-if="face">
            <span class="corner">{{ face.rank }}<br />{{ face.pip }}</span>
            <span class="pip">{{ face.pip }}</span>
            <span class="corner corner-end">{{ face.rank }}<br />{{ face.pip }}</span>
          </template>
        </div>
        <div class="side back"><span>☉</span></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card {
  position: relative;
  aspect-ratio: 5 / 7;
  perspective: 600px;
  --lx: 0;
  --ly: 0;
}

/* The card leans towards the pointer. */
.lean {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transform: rotateX(calc(var(--ly) * -9deg)) rotateY(calc(var(--lx) * 11deg));
  transition: transform 0.25s ease-out;
}

.turn {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transition: transform 0.5s var(--ease-spring);
  /* A hand's cards turn one after another: `--flip-delay` on the card. */
  transition-delay: var(--flip-delay, 0s);
}

@media (prefers-reduced-motion: reduce) {
  .lean {
    transform: none;
  }

  .turn {
    transition-delay: 0s;
  }
}

.turn.down {
  transform: rotateY(180deg);
}

/*
 * A side of the slab. Its edge is the glass's thickness: a bright bevel on
 * top, a darker one below, then the layers of its rim stacked under it, and
 * the shade it casts on the felt.
 */
.side {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 9cqw;
  backface-visibility: hidden;
  box-shadow:
    inset 0 0 0 1px oklch(100% 0 0 / 0.55),
    inset 0 2cqw 1.5cqw -1cqw oklch(100% 0 0 / 0.9),
    inset 0 -3cqw 3cqw -2cqw oklch(0% 0 0 / 0.22),
    0 0.6cqw 0 color-mix(in oklab, var(--edge) 85%, black),
    0 1.4cqw 0 color-mix(in oklab, var(--edge) 60%, black),
    0 2cqw 2px oklch(0% 0 0 / 0.5),
    0 9cqw 12cqw -6cqw oklch(0% 0 0 / 0.6);
}

/* The glint: a band of light across the glass, sliding with the pointer. */
.side::after {
  content: '';
  position: absolute;
  inset: -40%;
  background: linear-gradient(
    115deg,
    transparent 40%,
    oklch(100% 0 0 / 0.5) 47%,
    oklch(100% 0 0 / 0.12) 52%,
    transparent 58%
  );
  transform: translate(calc(var(--lx) * 28% - 18%), calc(var(--ly) * 20% - 14%));
  transition: transform 0.25s ease-out;
  mix-blend-mode: soft-light;
  pointer-events: none;
}

/* The face: frosted ivory glass, lighter where the lamp falls, its rank and suit set inside it. */
.front {
  --edge: var(--casino-ivory);
  background:
    radial-gradient(ellipse 90% 60% at 30% 0%, oklch(100% 0 0 / 0.85), transparent 70%),
    linear-gradient(
      160deg,
      color-mix(in oklab, var(--casino-ivory) 96%, transparent),
      color-mix(in oklab, var(--casino-ivory) 82%, var(--casino-felt)) 120%
    );
  color: var(--casino-black);
}

.front.red {
  color: var(--casino-red);
}

/* Ink under the surface: a light edge below it, as through glass. */
.corner,
.pip {
  text-shadow:
    0 0.5cqw 0 oklch(100% 0 0 / 0.7),
    0 -0.3cqw 0.6cqw oklch(0% 0 0 / 0.18);
}

.corner {
  position: absolute;
  top: 6cqw;
  left: 9cqw;
  font-size: 22cqw;
  font-weight: 700;
  line-height: 0.95;
  text-align: center;
}

.corner-end {
  top: auto;
  left: auto;
  right: 9cqw;
  bottom: 6cqw;
  transform: rotate(180deg);
}

.pip {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: 52cqw;
  line-height: 1;
  opacity: 0.92;
}

/* The back: the brand's red as glass, a brass lattice etched in it, the ☉ in the middle. */
.back {
  --edge: var(--casino-red);
  display: grid;
  place-items: center;
  transform: rotateY(180deg);
  background:
    radial-gradient(ellipse 90% 60% at 30% 0%, oklch(100% 0 0 / 0.3), transparent 70%),
    repeating-linear-gradient(
      45deg,
      color-mix(in oklab, var(--casino-brass) 45%, transparent) 0 1px,
      transparent 1px 9cqw
    ),
    repeating-linear-gradient(
      -45deg,
      color-mix(in oklab, var(--casino-brass) 45%, transparent) 0 1px,
      transparent 1px 9cqw
    ),
    linear-gradient(
      160deg,
      color-mix(in oklab, var(--casino-red) 88%, white),
      color-mix(in oklab, var(--casino-red) 80%, black)
    );
  color: var(--casino-brass);
  font-size: 40cqw;
  line-height: 1;
  text-shadow: 0 1px 2px oklch(0% 0 0 / 0.5);
}

/* The back's frame, inside the glass. */
.back::before {
  content: '';
  position: absolute;
  inset: 5cqw;
  border-radius: 6cqw;
  box-shadow:
    inset 0 0 0 1px color-mix(in oklab, var(--casino-brass) 70%, transparent),
    inset 0 0 6cqw oklch(0% 0 0 / 0.3);
}
</style>
