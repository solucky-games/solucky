<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui';
import { flagEmoji } from '@solucky/client';

import { POKER_CHAT_LENGTH, type PokerChat } from '~/utils/poker';

/**
 * A poker table's chat, live: two channels, the viewers' (anyone signed in
 * writes) and the players' (only those seated write; everyone reads). New
 * lines keep the list at its end unless the reader scrolled up. A name opens
 * a menu: the player's page, mute (their lines stay hidden on this device)
 * and report the line to the operator.
 */
const props = defineProps<{
  lines: readonly PokerChat[];
  /** This page proved its wallet: it can write. */
  signedIn: boolean;
  /** It sits at the table: it can write in the players' channel. */
  seated: boolean;
  connected: boolean;
  me: string | null;
  /** One channel only, the viewers': a room's chat, with no table. */
  single?: boolean;
}>();
const emit = defineEmits<{ say: [channel: 'v' | 'p', text: string]; signIn: [] }>();
const { t } = useI18n();

const channel = ref<'v' | 'p'>('v');
const count = (c: 'v' | 'p') => props.lines.filter((line) => line.c === c).length;
const tabs = computed(() => [
  { value: 'v', label: t('poker.chat.viewers'), badge: count('v') || undefined },
  { value: 'p', label: t('poker.chat.players'), badge: count('p') || undefined },
]);
const shown = computed(() => props.lines.filter((line) => line.c === channel.value));
const canWrite = computed(() => props.signedIn && (channel.value === 'v' || props.seated));
const text = ref('');

const list = useTemplateRef<HTMLElement>('list');
let pinned = true;
function onScroll() {
  const el = list.value;
  if (el) pinned = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
}
watch(
  [shown, channel],
  async () => {
    if (!pinned) return;
    await nextTick();
    list.value?.scrollTo({ top: list.value.scrollHeight });
  },
  { flush: 'post' },
);

function send() {
  const line = text.value.trim();
  if (!line || !canWrite.value) return;
  emit('say', channel.value, line);
  text.value = '';
  pinned = true;
}
const name = (line: PokerChat) => nameOf(line.who.name, line.who.a);

const localePath = useLocalePath();
const toast = useToast();
const { isMuted, toggle } = useMuted();
function menu(line: PokerChat): DropdownMenuItem[] {
  const a = line.who.a;
  const page = { label: t('poker.chat.page'), icon: 'i-lucide-user', to: localePath(`/${line.who.name ?? a}`) };
  if (a === props.me) return [page];
  const mute = {
    label: t(isMuted(a) ? 'poker.chat.unmute' : 'poker.chat.mute'),
    icon: isMuted(a) ? 'i-lucide-volume-2' : 'i-lucide-volume-x',
    onSelect: () => toggle(a),
  };
  const report = { label: t('poker.chat.report'), icon: 'i-lucide-flag', onSelect: () => sendReport(line) };
  return props.signedIn && !isMuted(a) ? [page, mute, report] : [page, mute];
}
async function sendReport(line: PokerChat) {
  const proof = currentProof();
  if (!proof) return;
  try {
    await $fetch('/api/report', { method: 'POST', body: { proof, a: line.who.a, m: line.m, at: line.at } });
    toast.add({ title: t('poker.chat.reported'), color: 'success' });
  } catch (error) {
    toast.add({ title: t('poker.chat.reportFailed'), description: friendlyError(error, t), color: 'error' });
  }
}
</script>

<template>
  <LotterySurface as="aside" class="flex min-h-80 flex-col p-5 sm:p-6" :aria-label="t('poker.chat.title')">
    <UTabs v-if="!single" v-model="channel" :items="tabs" :content="false" variant="pill" size="sm" color="neutral" />
    <ul
      ref="list"
      class="mt-4 flex max-h-96 min-h-40 flex-1 flex-col gap-2.5 overflow-y-auto rounded-2xl p-3 shadow-(--neu-in-sm) lg:max-h-none lg:basis-0"
      aria-live="polite"
      data-testid="poker-chat"
      @scroll.passive="onScroll"
    >
      <li v-if="!shown.length" class="m-auto text-sm text-muted">{{ t('poker.chat.empty') }}</li>
      <li v-for="line in shown" :key="`${line.at}${line.who.a}`" class="line flex items-start gap-2">
        <UAvatar :src="avatarSrc(line.who)" alt="" size="2xs" :ui="{ image: '[image-rendering:pixelated]' }" />
        <p class="min-w-0 text-sm leading-snug wrap-anywhere">
          <UDropdownMenu :items="menu(line)" :content="{ align: 'start' }">
            <button
              type="button"
              class="me-1 text-xs font-medium hover:underline"
              :class="line.who.a === me ? 'text-primary' : 'text-muted'"
            >
              {{ flagEmoji(line.who.cc) }} <bdi>{{ name(line) }}</bdi>
            </button>
          </UDropdownMenu>
          <span v-if="isMuted(line.who.a)" class="text-dimmed italic">{{ t('poker.chat.muted') }}</span>
          <bdi v-else>{{ line.m }}</bdi>
        </p>
      </li>
    </ul>
    <form v-if="canWrite" class="mt-3 flex gap-2" @submit.prevent="send">
      <UInput
        v-model="text"
        :placeholder="t('poker.chat.placeholder')"
        :aria-label="t('poker.chat.placeholder')"
        :maxlength="POKER_CHAT_LENGTH"
        autocomplete="off"
        class="flex-1"
      />
      <UButton type="submit" icon="i-lucide-send" :aria-label="t('poker.chat.send')" :disabled="!text.trim()" />
    </form>
    <p v-else-if="signedIn" class="mt-3 text-center text-xs text-muted">{{ t('poker.chat.playersOnly') }}</p>
    <UButton
      v-else-if="connected"
      :label="t('poker.chat.signIn')"
      color="neutral"
      variant="soft"
      size="sm"
      block
      class="mt-3"
      @click="emit('signIn')"
    />
    <p v-else class="mt-3 text-center text-xs text-muted">{{ t('poker.chat.signIn') }}</p>
  </LotterySurface>
</template>

<style scoped>
.line {
  animation: line 0.3s var(--ease-out-expo) both;
}

@keyframes line {
  from {
    opacity: 0;
    transform: translateY(0.4rem);
  }
}
</style>
