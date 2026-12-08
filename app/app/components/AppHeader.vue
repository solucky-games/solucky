<script setup lang="ts">
import { GAME_SLUGS } from '@solucky/client';

const { t } = useI18n();
const localePath = useLocalePath();
const faucet = useFaucet();
const game = useGame();
const section = usePageSection();

// The bar is the same on every page: logo, the player's chips in its middle,
// the chat, the settings (network, theme, sound and language) and wallet,
// with no menu behind a toggle. The game tabs live in the layout's sidebar
// (a phone's dock at the bottom edge), so from md up the bar spans the whole
// width, its logo over the sidebar. UHeader names the logo's link after the plain text in its title slot
// (comments included, in development), so the slot holds components only:
// the Beta badge is a UBadge.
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
    <template #title>
      <span class="flex items-center gap-2">
        <AppLogo />
        <UBadge
          :label="t('header.beta')"
          color="primary"
          variant="soft"
          size="sm"
          class="hidden bg-transparent px-2 font-mono text-[0.6rem] tracking-[0.18em] uppercase shadow-(--neu-in-sm) sm:inline-flex"
        />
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
      <ClientOnly>
        <LazyWalletButton />
        <template #fallback>
          <USkeleton class="h-8 w-36" />
        </template>
      </ClientOnly>
    </template>
  </UHeader>
</template>
