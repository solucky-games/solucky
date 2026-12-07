<script setup lang="ts">
import { flagEmoji } from '@solucky/client';

import type { Who } from '~/utils/profile';

/**
 * Who is in the baccarat room: the players who signed in. From a table you
 * host or sit at that still sells seats, each of them can be invited to it.
 */
const props = defineProps<{
  people: readonly Who[];
  me: string | null;
  signedIn: boolean;
  connected: boolean;
  canInvite: boolean;
}>();
const emit = defineEmits<{ invite: [who: Who]; signIn: [] }>();
const { t } = useI18n();
const localePath = useLocalePath();
// Resolved here, where Nuxt turns it into an import: in the template it finds nothing.
const NuxtLink = resolveComponent('NuxtLink');

/** The players invited from this page: once each. */
const invited = ref(new Set<string>());
function invite(who: Who) {
  invited.value = new Set(invited.value).add(who.a);
  emit('invite', who);
}
const name = (who: Who) => nameOf(who.name, who.a);
const sorted = computed(() => [...props.people].sort((a, b) => Number(b.a === props.me) - Number(a.a === props.me)));
</script>

<template>
  <LotterySurface as="section" class="p-5 sm:p-6" :aria-label="t('baccarat.people.title')">
    <h2 class="kicker flex items-center justify-between text-xs text-muted">
      {{ t('baccarat.people.title') }}
      <span class="font-mono">{{ people.length }}</span>
    </h2>
    <p v-if="!people.length" class="py-4 text-center text-sm text-muted">{{ t('baccarat.people.empty') }}</p>
    <ul v-else class="mt-3 max-h-64 space-y-1.5 overflow-y-auto" data-testid="baccarat-people">
      <li v-for="who in sorted" :key="who.a" class="flex items-center gap-2 rounded-xl px-2 py-1.5">
        <UAvatar :src="avatarSrc(who)" alt="" size="xs" :ui="{ image: '[image-rendering:pixelated]' }" />
        <component
          :is="who.name ? NuxtLink : 'span'"
          :to="who.name ? localePath(`/${who.name}`) : undefined"
          class="min-w-0 flex-1 truncate text-sm"
          :class="who.a === me ? 'text-primary' : 'text-default'"
        >
          {{ flagEmoji(who.cc) }} <bdi>{{ name(who) }}</bdi>
        </component>
        <UButton
          v-if="canInvite && who.a !== me"
          :label="invited.has(who.a) ? t('baccarat.people.invited') : t('baccarat.people.invite')"
          :icon="invited.has(who.a) ? 'i-lucide-check' : 'i-lucide-send'"
          color="neutral"
          variant="soft"
          size="xs"
          :disabled="invited.has(who.a)"
          @click="invite(who)"
        />
      </li>
    </ul>
    <template v-if="!signedIn">
      <UButton
        v-if="connected"
        :label="t('baccarat.people.signIn')"
        color="neutral"
        variant="soft"
        size="sm"
        block
        class="mt-3"
        @click="emit('signIn')"
      />
      <p v-else class="mt-3 text-center text-xs text-muted">{{ t('baccarat.people.signIn') }}</p>
    </template>
  </LotterySurface>
</template>
