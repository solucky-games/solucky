<script setup lang="ts">
import type { NuxtError } from '#app';

import type { Locale } from '~~/i18n/languages';

/**
 * The error page: a page that is not there (404), or one that broke. The
 * lucky cat (the logo, its raised paw cut out of the picture and swung from
 * the elbow) waves for it anyway and looks around for it; the 4 it knocked
 * wobbles. Pet the cat and it hops and says the next line; the seventh is a
 * jackpot of pets. Everything holds still under reduced motion (main.css).
 */
const props = defineProps<{ error: NuxtError }>();

const { t, locale } = useI18n();
const localePath = useLocalePath();
const sound = useSound();

// app.vue does not render with an error: this page sets its own language and direction.
const ui = computed(() => UI_LOCALES[locale.value as Locale] ?? UI_LOCALES.en);
const localeHead = useLocaleHead();
useHead(() => ({ htmlAttrs: { lang: localeHead.value.htmlAttrs.lang, dir: localeHead.value.htmlAttrs.dir } }));

const code = computed(() => props.error.statusCode || 500);
const lost = computed(() => code.value === 404);
const digits = computed(() => String(code.value));
const title = computed(() => t(lost.value ? 'lost.title' : 'lost.brokenTitle'));
useSeoMeta({ title: () => `${title.value} · S☉Lucky`, robots: 'noindex' });

/** What the cat says, the next line at each pet. */
const LINES = ['look', 'wheel', 'wave', 'fetch', 'bag', 'again', 'jackpot'] as const;
const pets = ref(0);
const line = computed(() => LINES[pets.value % LINES.length]!);
const hopping = ref(false);
const burst = useTemplateRef<{ fire: (count?: number, fly?: boolean) => void }>('burst');

function pet() {
  pets.value++;
  hopping.value = true;
  const jackpot = line.value === 'jackpot';
  sound.play(jackpot ? 'committed' : 'click');
  burst.value?.fire(jackpot ? 40 : 8, false);
}
</script>

<template>
  <UApp :locale="ui">
    <NuxtLayout>
      <UContainer class="flex flex-col items-center py-10 text-center sm:py-16">
        <div class="rise flex h-24 items-end" style="--rise: 0">
          <p
            class="bubble rounded-2xl bg-default px-4 py-2.5 text-sm text-highlighted shadow-(--neu-sm)"
            aria-live="polite"
          >
            <Transition name="quip" mode="out-in">
              <span :key="pets" class="block">{{ t(`lost.quips.${line}`, { code }) }}</span>
            </Transition>
          </p>
        </div>

        <div class="rise mt-5 flex items-end justify-center gap-1 sm:gap-3" style="--rise: 1" dir="ltr">
          <span class="digit text-lucky" aria-hidden="true">{{ digits[0] }}</span>
          <button
            type="button"
            class="cat"
            :class="{ hopping }"
            :aria-label="t('lost.pet')"
            @click="pet"
            @animationend.self="hopping = false"
          >
            <span class="look">
              <img src="/logo.png" alt="" width="268" height="320" draggable="false" class="still" />
              <img src="/logo.png" alt="" width="268" height="320" draggable="false" class="paw" />
            </span>
            <span class="wonder" aria-hidden="true"><i>?</i><i>?</i><i>?</i></span>
            <LotteryBurst ref="burst" />
          </button>
          <span class="digit tipsy text-lucky" aria-hidden="true">{{ digits[2] }}</span>
        </div>

        <p class="kicker rise mt-10" style="--rise: 2">{{ t('lost.code', { code }) }}</p>
        <h1 class="rise mt-3 text-4xl font-light tracking-tight text-highlighted sm:text-6xl" style="--rise: 3">
          {{ title }}
        </h1>
        <p class="rise mt-5 max-w-lg text-lg text-pretty text-muted" style="--rise: 4">
          {{ t(lost ? 'lost.body' : 'lost.brokenBody') }}
        </p>
        <div class="rise mt-9 flex flex-wrap justify-center gap-3" style="--rise: 5">
          <UButton
            :label="t('lost.home')"
            :to="localePath('/')"
            size="xl"
            icon="i-lucide-house"
            class="bg-lucky rounded-2xl px-6 font-medium text-white shadow-(--neu-accent) hover:opacity-95 active:shadow-(--neu-in-sm)"
          />
          <UButton
            v-if="!lost"
            :label="t('lost.retry')"
            size="xl"
            icon="i-lucide-rotate-ccw"
            color="neutral"
            variant="outline"
            class="rounded-2xl px-6"
            @click="reloadNuxtApp()"
          />
        </div>
      </UContainer>
    </NuxtLayout>
  </UApp>
</template>

<style scoped>
/* What the cat says, with a tail pointing down at it. */
.bubble {
  position: relative;
  max-width: min(19rem, 85vw);
  text-wrap: balance;
}

.bubble::after {
  content: '';
  position: absolute;
  inset-inline-start: 50%;
  bottom: -0.35rem;
  width: 0.8rem;
  height: 0.8rem;
  background: inherit;
  transform: translateX(-50%) rotate(45deg);
}

.quip-enter-active,
.quip-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.2s var(--ease-spring);
}

.quip-enter-from {
  opacity: 0;
  transform: scale(0.85);
}

.quip-leave-to {
  opacity: 0;
}

.digit {
  display: inline-block;
  font-size: clamp(5.5rem, 24vw, 12rem);
  font-weight: 500;
  line-height: 0.8;
  letter-spacing: -0.04em;
}

/* The 4 the cat's paw keeps knocking: it leans, nearly falls, and catches itself. */
.tipsy {
  transform-origin: 15% 100%;
  animation: tipsy 4s ease-in-out infinite;
}

@keyframes tipsy {
  0%,
  40%,
  100% {
    transform: rotate(4deg);
  }
  50% {
    transform: rotate(17deg);
  }
  56% {
    transform: rotate(9deg);
  }
  62% {
    transform: rotate(14deg);
  }
  72% {
    transform: rotate(4deg);
  }
}

.cat {
  position: relative;
  width: clamp(7rem, 30vw, 13.5rem);
  aspect-ratio: 268 / 320;
  cursor: pointer;
  border-radius: calc(var(--ui-radius) * 3);
  -webkit-tap-highlight-color: transparent;
}

.cat:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 6px;
}

/* A pet: a hop with a squash on landing. */
.cat.hopping {
  animation: hop 0.55s var(--ease-spring);
}

@keyframes hop {
  0% {
    transform: none;
  }
  35% {
    transform: translateY(-16%) scale(0.95, 1.05);
  }
  65% {
    transform: translateY(0) scale(1.08, 0.92);
  }
  100% {
    transform: none;
  }
}

/* Looking around for the page: a lean one way, then the other. */
.look {
  position: absolute;
  inset: 0;
  transform-origin: 50% 100%;
  animation: look 5s ease-in-out infinite;
}

@keyframes look {
  0%,
  100% {
    transform: none;
  }
  20%,
  40% {
    transform: rotate(-4deg);
  }
  60%,
  80% {
    transform: rotate(3deg);
  }
}

.look img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  user-select: none;
}

/* The picture without its raised forearm, notched down the arm's outer edge so the swinging copy never shows twice. */
.still {
  clip-path: polygon(0 0, 78.7% 0, 78.7% 33.75%, 89.6% 33.75%, 89.6% 41.9%, 100% 41.9%, 100% 100%, 0 100%);
}

/* The raised forearm alone, swung from the elbow: a wave, a wave, then a frantic one. */
.paw {
  clip-path: polygon(78.7% 0, 100% 0, 100% 43.75%, 78.7% 43.75%);
  transform-origin: 86.6% 40.6%;
  animation: wave 2.6s ease-in-out infinite;
}

.hopping .paw {
  animation-duration: 0.7s;
}

@keyframes wave {
  0%,
  26%,
  52%,
  100% {
    transform: rotate(-3deg);
  }
  13%,
  39% {
    transform: rotate(12deg);
  }
  58%,
  70%,
  82% {
    transform: rotate(12deg);
  }
  64%,
  76%,
  88% {
    transform: rotate(-3deg);
  }
}

/* Question marks rising off its head. */
.wonder i {
  position: absolute;
  top: 2%;
  font-style: normal;
  font-weight: 700;
  font-size: clamp(1rem, 4vw, 1.6rem);
  color: var(--ui-text-muted);
  opacity: 0;
  animation: wonder 3s ease-out infinite;
}

.wonder i:nth-child(1) {
  left: 18%;
}

.wonder i:nth-child(2) {
  left: 44%;
  animation-delay: 1s;
}

.wonder i:nth-child(3) {
  left: 66%;
  animation-delay: 2s;
}

@keyframes wonder {
  0% {
    opacity: 0;
    transform: translateY(0) scale(0.6) rotate(-10deg);
  }
  20% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(-2.2rem) scale(1.1) rotate(12deg);
  }
}
</style>
