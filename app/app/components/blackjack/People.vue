<script setup lang="ts">
import { flagEmoji } from '@solucky/client';

import type { Who } from '~/utils/profile';

/**
 * Who is in the blackjack room: every player who signed in on its pages.
 * Beside each, a button to challenge them (open a table and invite them),
 * or, from an open table you sit at, to invite them to it.
 */
defineProps<{
  people: readonly Who[];
  me: string | null;
  signedIn: boolean;
  connected: boolean;
  /** You sit at an open table with a free seat: the button invites to it. */
  inviting: boolean;
  /** A table can be opened: the button challenges. */
  canOpen: boolean;
}>();
const emit = defineEmits<{ invite: [who: Who]; challenge: [who: Who]; signIn: [] }>();
const { t } = useI18n();
const localePath = useLocalePath();
const name = (who: Who) => (who.name ? `@${who.name}` : shortAddress(who.a, 4));
</script>

<template>
  <LotterySurface as="aside" class="flex flex-col p-5 sm:p-6" :aria-label="t('blackjack.people.title')">
    <h2 class="kicker flex items-center gap-2 text-muted">
      <span class="led-dot text-tertiary" aria-hidden="true" />
      {{ t('blackjack.people.title') }}
      <span class="readout ms-auto tabular-nums">{{ people.length }}</span>
    </h2>
    <p v-if="!people.length" class="mt-4 text-sm text-muted">{{ t('blackjack.people.empty') }}</p>
    <TransitionGroup v-else tag="ul" name="row" class="mt-4 flex flex-col gap-2" data-testid="blackjack-people">
      <li v-for="who in people" :key="who.a" class="flex items-center gap-2">
        <NuxtLink :to="localePath(`/${who.name ?? who.a}`)" class="flex min-w-0 flex-1 items-center gap-2">
          <UAvatar :src="avatarSrc(who)" alt="" size="xs" :ui="{ image: '[image-rendering:pixelated]' }" />
          <span class="truncate text-sm" :class="{ 'text-primary': who.a === me }">
            {{ flagEmoji(who.cc) }} <bdi>{{ who.a === me ? t('blackjack.you') : name(who) }}</bdi>
          </span>
        </NuxtLink>
        <UButton
          v-if="who.a !== me && (inviting || canOpen)"
          :label="inviting ? t('blackjack.people.invite') : t('blackjack.people.challenge')"
          :aria-label="`${inviting ? t('blackjack.people.invite') : t('blackjack.people.challenge')} ${name(who)}`"
          :icon="inviting ? 'i-lucide-send' : 'i-lucide-swords'"
          color="neutral"
          variant="soft"
          size="xs"
          @click="inviting ? emit('invite', who) : emit('challenge', who)"
        />
      </li>
    </TransitionGroup>
    <UButton
      v-if="connected && !signedIn"
      :label="t('blackjack.people.signIn')"
      color="neutral"
      variant="soft"
      size="sm"
      block
      class="mt-4"
      @click="emit('signIn')"
    />
  </LotterySurface>
</template>

<style scoped>
.row-move,
.row-enter-active,
.row-leave-active {
  transition:
    transform 0.4s var(--ease-out-expo),
    opacity 0.3s;
}

.row-enter-from,
.row-leave-to {
  opacity: 0;
  transform: translateX(0.5rem);
}
</style>
