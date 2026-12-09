<script setup lang="ts">
import { GAME_SLUGS } from '@solucky/client';

const { t } = useI18n();
const localePath = useLocalePath();
const faucet = useFaucet();
const game = useGame();
const section = usePageSection();
const { isMainnet } = useSolana();
const network = computed(() => (isMainnet ? t('network.main') : t('network.test')));

// The bar is the same on every page: logo, the player's chips in its middle,
// the chat, the settings (network, theme, sound and language) and wallet,
// with no menu behind a toggle. The game tabs live in the layout's sidebar
// (a phone's dock at the bottom edge), so from md up the bar spans the whole
// width, its logo over the sidebar. Beside the logo's link, outside it, a
// chip names the network and opens its choice (as in the settings).
</script>

<template>
  <UHeader
    :to="localePath('/')"
    title="S☉Lucky"
    :toggle="false"
    :ui="{
      // On a short screen (a phone on its side) it scrolls away with the page
      // instead of taking a third of it.
      root: '[@media(max-height:30rem)]:static',
      // Beside the sidebar, the whole width, its logo over the sidebar's games.
      container: 'md:max-w-none md:px-6',
      // Nuxt UI shows the middle from lg only; the chips show at every size.
      center: 'flex',
      // Button labels never wrap: a tight bar hides them first (below).
      right: 'whitespace-nowrap',
    }"
  >
    <template #left>
      <span class="flex items-center gap-2">
        <ULink :to="localePath('/')" aria-label="S☉Lucky" class="flex shrink-0 items-center">
          <AppLogo />
        </ULink>
        <UPopover :content="{ align: 'start', sideOffset: 8 }" :ui="{ content: 'w-[min(100vw-2rem,22rem)] p-2' }">
          <button
            type="button"
            class="network rounded-full px-2 py-0.5 shadow-(--neu-in-sm)"
            :class="isMainnet ? 'text-success' : 'text-warning'"
            :aria-label="`${t('network.label')}: ${network}`"
          >
            {{ network }}
          </button>
          <template #content>
            <p class="kicker px-2.5 pt-1 pb-2">{{ t('network.label') }}</p>
            <AppNetwork />
          </template>
        </UPopover>
      </span>
    </template>

    <ClientOnly>
      <ChipsPill />
    </ClientOnly>

    <template #right>
      <!-- On a game's own page, the way back to its table. -->
      <UButton
        v-if="section === 'info'"
        :label="t('home.playNow')"
        :aria-label="t('home.playNow')"
        :to="localePath(playPath(GAME_SLUGS[game]))"
        icon="i-lucide-ticket"
        size="sm"
        :ui="{ label: 'hidden sm:inline' }"
        class="bg-lucky-gold rounded-xl font-semibold text-white shadow-(--neu-accent) hover:opacity-95 active:shadow-(--neu-in-sm)"
      />
      <!-- Only for a connected wallet under ◎0.1; its balance lives in the browser, so the button does too. -->
      <ClientOnly>
        <UTooltip
          v-if="faucet.low.value"
          :text="t('header.faucetTip', { amount: FAUCET_SOL })"
          :disabled="!faucet.url.value"
        >
          <UButton
            :label="t('header.getSol')"
            :aria-label="t('header.getSol')"
            icon="i-lucide-droplets"
            :ui="{ label: 'hidden md:inline' }"
            size="xs"
            color="tertiary"
            variant="soft"
            :to="faucet.url.value ?? undefined"
            :target="faucet.url.value ? '_blank' : undefined"
            :loading="faucet.busy.value"
            class="font-mono tracking-wider uppercase"
            @click="faucet.request()"
          />
        </UTooltip>
      </ClientOnly>
      <ClientOnly>
        <AppInstall />
      </ClientOnly>
      <ClientOnly>
        <AppChat />
      </ClientOnly>
      <AppSettings />
      <!-- On a phone the bar is tight: the connect button is its icon (the tables' docks keep the words). -->
      <ClientOnly>
        <span class="contents max-sm:[&_[data-slot=label]]:sr-only">
          <LazyWalletButton />
        </span>
        <template #fallback>
          <USkeleton class="h-8 w-36" />
        </template>
      </ClientOnly>
    </template>
  </UHeader>
</template>

<style scoped>
.network {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  white-space: nowrap;
  transition: box-shadow 0.2s;
}

.network:hover,
.network[data-state='open'] {
  box-shadow: var(--neu-xs);
}

/* The mono face has no Arabic, Hebrew, Devanagari or Thai: its fallback draws them unjoined. */
.network:is(:lang(ar), :lang(he), :lang(hi), :lang(th)) {
  font-family: var(--font-sans);
  font-size: 0.7rem;
  letter-spacing: 0;
}
</style>
