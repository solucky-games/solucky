<script setup lang="ts">
import { shareOrCopy } from '~/utils/share';

/** Shares a page of the site (this one by default) with the share sheet, or copies its link. */
const props = defineProps<{ path?: string; text?: string }>();
const { t } = useI18n();
const toast = useToast();
const route = useRoute();

async function share() {
  const url = new URL(props.path ?? route.fullPath, location.origin).href;
  if ((await shareOrCopy({ title: props.text ?? document.title, url })) === 'copied')
    toast.add({ title: t('share.copied'), icon: 'i-lucide-check', color: 'success', duration: 2_000 });
}
</script>

<template>
  <UButton
    icon="i-lucide-share-2"
    color="neutral"
    variant="ghost"
    :aria-label="t('share.label')"
    :title="t('share.label')"
    @click="share"
  />
</template>
