import { randomUUID } from 'node:crypto';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { GAME_SLUGS } from '@solucky/client';

import { HOME_GAME, playPath } from './app/utils/play';
import { THEME_SCRIPT } from './app/utils/themes';
import { DEFAULT_LOCALE, LOCALES } from './i18n/languages';

/**
 * Security headers for production. The app talks to user-configured RPC
 * endpoints and browser wallets, so `connect-src` allows any HTTPS/WSS host
 * (plus localhost for local clusters). Nuxt's hydration payload and the color
 * mode script are inline, hence `'unsafe-inline'` for scripts; nothing is ever
 * loaded from another origin. On Cloudflare, Nitro also writes these to
 * `_headers` so static files get them too.
 */
const securityHeaders = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self' https: wss: http://127.0.0.1:* ws://127.0.0.1:* http://localhost:* ws://localhost:*",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
};

/**
 * The dApp pages, in every language: the games' tables (`/` for the
 * roulette, then `/daily`, `/hourly`, `/guess`) and their rounds talk to a
 * wallet and an RPC endpoint, so they only render in the browser.
 */
const browserOnly = Object.fromEntries(
  LOCALES.flatMap(({ code }) => {
    const prefix = code === DEFAULT_LOCALE ? '' : `/${code}`;
    const localized = (path: string) => (path === '/' ? prefix || '/' : prefix + path);
    return [
      ...GAME_SLUGS.map((slug) => [localized(playPath(slug)), { ssr: false }]),
      [`${prefix}/rounds/**`, { ssr: false }],
    ];
  }),
);

/**
 * The home game's table and page are the home and `/info`
 * (pages/[[game]].vue, pages/info/[[game]].vue), so its own name leads there;
 * the tables used to live under `/play`. In every language.
 */
const tableRedirects = Object.fromEntries(
  LOCALES.flatMap(({ code }) => {
    const prefix = code === DEFAULT_LOCALE ? '' : `/${code}`;
    const redirect = (to: string) => ({ redirect: { to, statusCode: 301 } });
    return [
      [`${prefix}/${HOME_GAME}`, redirect(prefix || '/')],
      [`${prefix}/info/${HOME_GAME}`, redirect(`${prefix}/info`)],
      [`${prefix}/play`, redirect(prefix || '/')],
      [`${prefix}/play/**`, redirect(`${prefix}/**`)],
    ];
  }),
);

/**
 * Each production build names its JS files with a token of its own. Vite 8
 * keeps a chunk's name when only the CSS it preloads has changed, and
 * `/_nuxt/` is cached for a year (and by sw.js), so returning browsers kept
 * old chunks that loaded the previous build's CSS over the new one. The cost:
 * browsers fetch the JS again after every deploy. Drop this once Vite hashes
 * preloaded CSS by its content.
 */
const chunkNames = `_nuxt/[hash]-${randomUUID().slice(0, 8)}.js`;

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-10-01',
  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxtjs/i18n'],
  css: ['~/assets/css/main.css'],
  devtools: { enabled: true },
  // NUXT_BUILD_DIR builds somewhere else (`.nuxt` and `.output` inside it), so a build for the browser tests
  // does not rewrite the files of a `nuxt dev` that is running.
  ...(process.env.NUXT_BUILD_DIR && { buildDir: `${process.env.NUXT_BUILD_DIR}/.nuxt` }),

  app: {
    head: {
      // The title, description, lang and dir come from the page's language (app.vue);
      // this title only stays on the shell of the browser-only pages until they load.
      title: 'S☉Lucky',
      // Edge to edge on phones: main.css keeps the page clear of the notch and the home indicator.
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      meta: [
        // The default theme's night page (THEME_PAGE.neon); app.vue follows the theme in use.
        { name: 'theme-color', content: '#150f26' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'S☉Lucky' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      link: [
        // ?v=: bump it here and in manifest.webmanifest with each new logo, so
        // installed apps see their icon changed.
        { rel: 'icon', type: 'image/png', href: '/favicon.png?v=2' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png?v=2' },
        { rel: 'manifest', href: '/manifest.webmanifest' },
      ],
      // The stored theme, before the page paints (app.vue keeps it after).
      script: [{ innerHTML: THEME_SCRIPT }],
    },
  },

  // The games' own pages and the legal pages are rendered per request, so
  // runtime settings such as the cluster always apply (a prerendered page
  // would keep the build's values).
  // English lives at the root: /en/… addresses go there.
  routeRules: {
    ...browserOnly,
    ...tableRedirects,
    '/en': { redirect: { to: '/', statusCode: 301 } },
    '/en/**': { redirect: { to: '/**', statusCode: 301 } },
  },

  // Dev and HMR stay header-free; production responses carry the headers,
  // and production JS files carry the build's token (`chunkNames`).
  $production: {
    routeRules: {
      '/**': { headers: securityHeaders },
    },
    vite: {
      $client: {
        build: { rolldownOptions: { output: { chunkFileNames: chunkNames, entryFileNames: chunkNames } } },
      },
    },
  },

  runtimeConfig: {
    /** Draw notifications (`bun run vapid`): the VAPID private key, and the secret the crank reports draws with. */
    vapidPrivateKey: '',
    pushSecret: '',
    /**
     * The site's crank (server/tasks/crank.ts): the byte array of the key it
     * signs with (a secret; empty turns it off), and its priority fee in
     * micro-lamports per compute unit.
     */
    crankKeypair: '',
    /**
     * Poker's dealer (server/utils/pokerRoom.ts): the byte array of the key
     * that starts tables and reports their places, the one `admin dealer`
     * named on-chain (a secret). Empty falls back on the crank's key.
     */
    dealerKeypair: '',
    /**
     * Poker's house player (server/utils/pokerRoom.ts): the byte array of the
     * key whose purse keeps a table open and plays at it (a secret). Empty:
     * the house does not play.
     */
    houseKeypair: '',
    crankPriorityFee: 0,
    /**
     * A Pyth API key (a secret, from Pyth Terminal): the crank posts Pyth's
     * SOL/USD price from Hermes when the one on-chain gets old, so the
     * cashier can trade. Empty: it leaves the price to Pyth.
     */
    pythApiKey: '',
    /**
     * Where the site's RPC proxy (server/api/rpc.post.ts) and its crank send
     * their calls: a provider's URL, token included, kept on the server.
     * Defaults to the cluster's public endpoint.
     */
    rpcUpstream: '',
    public: {
      /** VAPID public key; empty hides draw notifications. */
      vapidKey: '',
      /** devnet, testnet, mainnet or localnet. */
      cluster: 'devnet',
      /**
       * The app's deployments on the other side of the header's network
       * selector (each cluster is its own site). Empty disables that side.
       */
      mainnetUrl: '',
      testnetUrl: '',
      /** RPC endpoint, without its auth token. Defaults to the public endpoint of the cluster. */
      rpcUrl: '',
      /** RPC websocket endpoint, without its auth token. Defaults to `rpcUrl` with ws(s)://. */
      rpcWsUrl: '',
      /**
       * The RPC provider's auth token (QuickNode), added as the last path segment
       * of both URLs: browsers cannot send it as a header. It reaches every
       * visitor, so restrict the endpoint to the site's domains at the provider.
       */
      rpcToken: '',
      /** Program address. Defaults to the address in the IDL. */
      programId: '',
      /**
       * Priority fee the app's transactions offer, in micro-lamports per
       * compute unit; 0 offers none. Wallets that find one keep it.
       */
      priorityFee: 0,
      /** Highest ticket number, shown until the on-chain config loads. */
      maxNumber: 21_000_000,
      /** Public URL of the site, for absolute links in social cards. */
      siteUrl: '',
      twitterUrl: '',
      discordUrl: '',
      githubUrl: 'https://github.com/nexow-ai/solucky',
      i18n: {
        /** Public URL of the site again, for the hreflang and canonical links. */
        baseUrl: '',
      },
    },
  },

  // English at the root, every other language under its code (/fr/play). The
  // language never comes from a cookie or a redirect: the header lists them
  // all, and components/AppLangSuggest.vue offers the browser's own once.
  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: DEFAULT_LOCALE,
    locales: LOCALES.map((l) => ({
      code: l.code,
      language: l.language,
      name: l.name,
      dir: ('dir' in l ? l.dir : 'ltr') as 'ltr' | 'rtl',
      file: `${l.code}.ts`,
    })),
    detectBrowserLanguage: false,
    experimental: { typedOptionsAndMessages: 'default' },
  },

  // Bundle only the icons the code uses; on edge presets the server falls
  // back to the Iconify CDN instead of shipping whole collections.
  icon: {
    clientBundle: { scan: true },
  },

  // Only generate CSS for the Nuxt UI components the app uses.
  ui: {
    experimental: { componentDetection: true },
    // The third accent, after the red and the gold (app.config.ts names its green).
    theme: { colors: ['primary', 'secondary', 'tertiary', 'success', 'info', 'warning', 'error'] },
  },

  // Serve gzip and brotli copies of static files from the Node server
  // (Cloudflare compresses on its own). WebSockets carry the play page's live
  // table (server/routes/_live.ts). Draw notification subscriptions
  // (server/utils/push.ts) live in the PUSH KV namespace on Cloudflare
  // (wrangler.jsonc), and in .data/push under the working directory on Node.
  // Player profiles (server/utils/profile.ts) live in the live table's
  // Durable Object on Cloudflare, and in .data/profiles on Node.
  nitro: {
    compressPublicAssets: true,
    ...(process.env.NUXT_BUILD_DIR && { output: { dir: `${process.env.NUXT_BUILD_DIR}/.output` } }),
    experimental: { websocket: true, tasks: true },
    // The site's crank, every minute. On Cloudflare, the Cron Trigger in
    // wrangler.jsonc must use the same pattern.
    scheduledTasks: { '* * * * *': ['crank'] },
    storage: {
      push: process.env.NITRO_PRESET?.startsWith('cloudflare')
        ? { driver: 'cloudflare-kv-binding', binding: 'PUSH' }
        : { driver: 'fs', base: './.data/push' },
      // Player profiles and the leaderboard: on Cloudflare the live table's
      // Durable Object mounts its own storage here (server/plugins/durable.ts).
      ...(!process.env.NITRO_PRESET?.startsWith('cloudflare') && {
        profiles: { driver: 'fs', base: './.data/profiles' },
        stats: { driver: 'fs', base: './.data/stats' },
      }),
    },
  },

  // The night palette is the house style; the toggle in the header still switches to light.
  colorMode: {
    preference: 'dark',
    fallback: 'dark',
  },

  fonts: {
    families: [
      { name: 'Space Grotesk', provider: 'google', weights: [300, 400, 500, 600, 700] },
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 600, 800] },
    ],
  },

  experimental: {
    // How often an open page asks for the latest build (app/plugins/pwa.client.ts).
    checkOutdatedBuildInterval: 10 * 60_000,
    // Page changes cross-fade with the View Transitions API (styles in main.css);
    // skipped where the browser lacks it or the visitor asks for less motion.
    viewTransition: true,
  },

  hooks: {
    // The service worker carries the build id, so every deploy changes its
    // bytes and browsers install it. Nitro has compressed it already: drop
    // those copies rather than serve the placeholder.
    'nitro:build:public-assets'(nitro) {
      const sw = join(nitro.options.output.publicDir, 'sw.js');
      writeFileSync(sw, readFileSync(sw, 'utf8').replace('__BUILD_ID__', nitro.options.runtimeConfig.app.buildId));
      for (const copy of [`${sw}.br`, `${sw}.gz`]) rmSync(copy, { force: true });
    },
  },

  vite: {
    optimizeDeps: {
      include: ['@solana/kit', '@solana/kit-plugin-rpc', '@solana/kit-plugin-wallet'],
    },
  },

  eslint: {
    config: { stylistic: false },
  },
});
