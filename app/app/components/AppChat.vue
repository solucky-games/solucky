<script setup lang="ts">
import type { PokerChat } from '~/utils/poker';

/**
 * The site's chat, behind a button in the header: anyone reads it, a
 * signed-in wallet with a profile writes (server/utils/chat.ts). A dot on
 * the button says lines came while it was closed.
 */
const { t } = useI18n();
const { onEvent } = useLive();
const { address } = useWallet();
const { me, signedIn, logIn, open: editing } = useProfile();

const open = ref(false);
const lines = ref<PokerChat[]>([]);
const unread = ref(false);
let loaded = false;

watch(open, async (now) => {
  if (!now) return;
  unread.value = false;
  if (loaded) return;
  loaded = true;
  lines.value = await $fetch<PokerChat[]>('/api/chat').catch(() => lines.value);
});
const off = onEvent((event) => {
  if (event.t !== 'chat') return;
  lines.value = event.all ? event.c : [...lines.value, ...event.c].slice(-50);
  if (!open.value && !event.all) unread.value = true;
});
onBeforeUnmount(off);
// A name in the chat leads to a player's page: the panel gets out of the way.
const route = useRoute();
watch(
  () => route.fullPath,
  () => (open.value = false),
);

function say(_channel: 'v' | 'p', text: string) {
  const proof = currentProof();
  if (proof) sendLive({ t: 'chat', s: text, proof });
}
// Writing takes a profile: without one, the form to make it.
function signIn() {
  if (me.value) logIn().catch(() => {});
  else editing.value = true;
}
</script>

<template>
  <USlideover v-model:open="open" :title="t('siteChat.title')" :description="t('siteChat.description')">
    <UButton
      icon="i-lucide-messages-square"
      color="neutral"
      variant="outline"
      square
      :aria-label="t('siteChat.title')"
      class="relative rounded-full aria-expanded:shadow-(--neu-in-sm)"
    >
      <span v-if="unread" class="unread bg-primary" aria-hidden="true" />
    </UButton>

    <template #body>
      <PokerChat
        single
        class="h-full"
        :lines="lines"
        :signed-in="signedIn && !!me"
        :seated="false"
        :connected="!!address"
        :me="address ?? null"
        @say="say"
        @sign-in="signIn"
      />
    </template>
  </USlideover>
</template>

<style scoped>
.unread {
  position: absolute;
  inset-inline-end: 0.15rem;
  top: 0.15rem;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 9999px;
  box-shadow: 0 0 0 2px var(--ui-bg);
}
</style>
