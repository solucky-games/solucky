<script setup lang="ts">
import { GAME_SLUGS } from '@solucky/client';

import type { Locale } from '~~/i18n/languages';

const config = useRuntimeConfig().public;
// Social cards need absolute addresses: the site's URL, else the canonical links' base, else this request's origin.
const origin = (config.siteUrl || config.i18n?.baseUrl || useRequestURL().origin).replace(/\/$/, '');
const { t, locale } = useI18n();
const ui = computed(() => UI_LOCALES[locale.value as Locale] ?? UI_LOCALES.en);
// Toasts at the end of the reading line; main.css lifts them (float-bottom) clear of the home indicator and the phone buy bar.
const toaster = computed(() => ({
  position: ui.value.dir === 'rtl' ? ('bottom-left' as const) : ('bottom-right' as const),
  class: 'float-bottom',
}));

// <html lang dir>, the page in every other language (hreflang) and og:locale.
const localeHead = useLocaleHead();
useHead(() => ({
  htmlAttrs: { lang: localeHead.value.htmlAttrs.lang, dir: localeHead.value.htmlAttrs.dir },
  link: localeHead.value.link,
  meta: localeHead.value.meta,
}));

// The theme on the page (main.css), and a phone's browser bar in its page's color, day or night.
const colorMode = useColorMode();
const { theme } = useTheme();
useHead({
  htmlAttrs: { 'data-theme': () => theme.value },
  meta: [
    { name: 'theme-color', content: () => THEME_PAGE[theme.value][colorMode.value === 'light' ? 'light' : 'dark'] },
  ],
});

// A game's pages (its own page, its table, its rounds) share its card, and a table game's room, tables or matches theirs; the other pages, the home page's.
const game = useGame();
const section = usePageSection();
const route = useRoute();
const baseName = useRouteBaseName();
const shareImage = computed(() => {
  const name = String(baseName(route));
  const table = TABLE_GAMES.find(
    (slug) => name.startsWith(slug) || (name === 'info-table' && route.params.game === slug),
  );
  return shareImagePath(table ?? (section.value === null ? HOME_GAME : GAME_SLUGS[game.value]));
});

// Defaults; each page sets its own title and summary over them.
useSeoMeta({
  title: () => t('meta.title'),
  description: () => t('meta.description'),
  ogDescription: () => t('meta.description'),
  ogImage: () => `${origin}${shareImage.value}`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: () => t('meta.ogImageAlt'),
});
</script>

<template>
  <UApp :locale="ui" :toaster="toaster">
    <NuxtLoadingIndicator color="var(--ui-primary)" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <ClientOnly>
      <LazyAppLangSuggest />
      <!-- The live table on every page: its toasts, and the profile form a connected wallet opens. -->
      <AppLive />
      <WalletProfileModal />
      <AppMusic />
    </ClientOnly>
  </UApp>
</template>
