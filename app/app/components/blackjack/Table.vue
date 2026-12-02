<script setup lang="ts">
import { flagEmoji } from '@solucky/client';

/**
 * Blackjack's table, head to head (useBlackjack): the opponent's hand at the
 * top, their second card face down until the hand is over, yours at the
 * bottom with its total, and between them whose move it is and its clock,
 * then the hand's result and the score. The moves under it follow the hand.
 */
const { t } = useI18n();
const { status, view, hand, seconds, find, hit, stand, again, leave } = useBlackjack();

const opponent = computed(() => {
  const h = hand.value;
  const name = h?.who?.name ? `@${h.who.name}` : t('blackjack.opponent');
  return h ? `${flagEmoji(h.who?.cc ?? h.cc)} ${name}` : name;
});

/** What the table is at, said to screen readers as it changes. */
const line = computed(() => {
  const h = hand.value;
  if (!view.value) return t(status.value === 'live' ? 'blackjack.idle' : 'blackjack.connecting');
  if (!h) return t('blackjack.waiting');
  if (h.gone) return t('blackjack.gone');
  if (h.result) return t(`blackjack.${h.result}`);
  return t(h.turn === 'you' ? 'blackjack.yourTurn' : 'blackjack.theirTurn');
});

/** After a hand: who asked for another. */
const note = computed(() => {
  const h = hand.value;
  if (!h?.result || h.gone) return '';
  return h.again[0] ? t('blackjack.againWait') : h.again[1] ? t('blackjack.againThem') : '';
});

const total = (n: number | null) => (n === null ? '' : ` · ${n > 21 ? t('blackjack.bust') : n}`);
</script>

<template>
  <section class="mx-auto max-w-3xl p-4 sm:p-8" :aria-label="t('blackjack.table')">
    <CardsDesk data-og-desk class="aspect-[4/5] sm:aspect-[16/10]">
      <div class="absolute inset-0 flex flex-col items-center justify-between px-6 py-[12%]">
        <!-- The opponent. -->
        <div class="flex flex-col items-center gap-2">
          <span
            class="kicker rounded-full bg-default px-2.5 py-1 text-[0.6rem] whitespace-nowrap text-muted shadow-(--neu-xs)"
          >
            {{ opponent }}{{ total(hand?.theirs ?? null) }}
          </span>
          <ul class="flex min-h-17 sm:min-h-23" :aria-label="t('blackjack.theirHand')" dir="ltr">
            <li v-for="(card, c) in hand?.them ?? []" :key="c" :class="{ '-ms-6 sm:-ms-8': c }">
              <CardsCard :card="card" class="w-12 sm:w-16" />
            </li>
          </ul>
        </div>

        <!-- Whose move, its clock, the result and the score. -->
        <div class="flex flex-col items-center gap-1 text-center">
          <p class="text-lg font-medium text-(--casino-ivory)" aria-live="polite">{{ line }}</p>
          <p v-if="hand?.turn" class="font-mono text-sm text-(--casino-brass)" aria-hidden="true">
            {{ t('blackjack.seconds', { n: seconds }) }}
          </p>
          <p v-if="note" class="text-sm text-(--casino-ivory) opacity-80">{{ note }}</p>
          <p v-if="hand" class="kicker mt-1 text-[0.6rem] text-(--casino-brass)">
            {{ t('blackjack.score', { you: hand.score[0], them: hand.score[1] }) }}
          </p>
        </div>

        <!-- You. -->
        <div class="flex flex-col-reverse items-center gap-2">
          <span
            class="kicker rounded-full bg-default px-2.5 py-1 text-[0.6rem] whitespace-nowrap text-primary shadow-(--neu-xs)"
          >
            {{ t('blackjack.you') }}{{ total(hand?.total ?? null) }}
          </span>
          <ul class="flex min-h-17 sm:min-h-23" :aria-label="t('blackjack.yourHand')" dir="ltr">
            <li v-for="(card, c) in hand?.you ?? []" :key="c" :class="{ '-ms-6 sm:-ms-8': c }">
              <CardsCard :card="card" class="w-12 sm:w-16" />
            </li>
          </ul>
        </div>
      </div>
    </CardsDesk>

    <div class="mt-8 flex justify-center gap-3">
      <template v-if="hand && !hand.result">
        <UButton :label="t('blackjack.hit')" size="lg" :disabled="hand.turn !== 'you'" @click="hit" />
        <UButton
          :label="t('blackjack.stand')"
          color="neutral"
          variant="soft"
          size="lg"
          :disabled="hand.turn !== 'you'"
          @click="stand"
        />
      </template>
      <template v-else-if="hand && !hand.gone">
        <UButton :label="t('blackjack.again')" size="lg" :disabled="hand.again[0]" @click="again" />
        <UButton :label="t('blackjack.leave')" color="neutral" variant="soft" size="lg" @click="leave" />
      </template>
      <UButton
        v-else-if="view && !hand"
        :label="t('blackjack.cancel')"
        color="neutral"
        variant="soft"
        size="lg"
        @click="leave"
      />
      <UButton v-else :label="t('blackjack.find')" size="lg" :disabled="status !== 'live'" @click="find" />
    </div>
  </section>
</template>
