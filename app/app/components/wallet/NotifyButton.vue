<script setup lang="ts">
/**
 * Notifications of your tables and matches, on or off: your move while you
 * are away, a table starting, a prize paid, an invitation. The browser's push
 * subscription is kept under your wallet (server/api/push), which the
 * sign-in proves, so only your own reach it. Hidden where the browser has no
 * Web Push.
 */
const { t, locale } = useI18n();
const toast = useToast();
const { vapidKey } = useRuntimeConfig().public;
const supported =
  !import.meta.dev && !!vapidKey && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const on = ref(false);
const games = ref<number[]>([]);
const busy = ref(false);

async function subscription(create: boolean) {
  const { pushManager } = await navigator.serviceWorker.ready;
  const current = await pushManager.getSubscription();
  if (current || !create) return current;
  const key = Uint8Array.from(atob(vapidKey.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
  return pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
}

onMounted(async () => {
  if (!supported) return;
  const current = await subscription(false);
  if (!current) return;
  const saved = await $fetch('/api/push', { query: { endpoint: current.endpoint } });
  on.value = saved.tables;
  games.value = saved.games;
});

async function toggle() {
  const proof = currentProof();
  if (!on.value && !proof) return toast.add({ title: t('push.tablesSignIn'), icon: 'i-lucide-bell-off' });
  busy.value = true;
  try {
    // The first one asks for the browser's permission.
    const current = await subscription(!on.value);
    if (!current) return;
    const saved = await $fetch('/api/push', {
      method: 'PUT',
      body: { subscription: current.toJSON(), games: games.value, locale: locale.value, tables: !on.value, proof },
    });
    on.value = saved.tables;
    if (!saved.tables && !saved.games.length) await current.unsubscribe();
    toast.add(
      on.value
        ? { title: t('push.enabled'), description: t('push.tablesEnabledHint'), icon: 'i-lucide-bell-ring' }
        : { title: t('push.disabled'), icon: 'i-lucide-bell-off' },
    );
  } catch {
    const blocked = Notification.permission === 'denied';
    toast.add({ title: blocked ? t('push.blocked') : t('push.failed'), color: 'error', icon: 'i-lucide-bell-off' });
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <UTooltip v-if="supported" :text="on ? t('push.tablesOff') : t('push.tablesOn')">
    <UButton
      :icon="on ? 'i-lucide-bell-ring' : 'i-lucide-bell'"
      :aria-label="on ? t('push.tablesOff') : t('push.tablesOn')"
      :aria-pressed="on"
      :color="on ? 'primary' : 'neutral'"
      variant="outline"
      size="sm"
      :loading="busy"
      class="rounded-full"
      :class="{ 'shadow-(--neu-in-sm) active:shadow-(--neu-in-sm)': on }"
      @click="toggle"
    />
  </UTooltip>
</template>
