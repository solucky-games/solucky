/**
 * Profiles live in the live table's Durable Object storage on Cloudflare
 * (server/utils/profile.ts): one place, strongly consistent, so a username is
 * claimed once. On Node they are in .data/profiles (nuxt.config.ts). So are
 * blackjack's tables (server/utils/blackjack.ts) and poker's
 * (server/utils/pokerRoom.ts), which on Node stay in memory.
 */
import { useDurableState } from '../utils/durable';
import { wakeBaccarat } from '../utils/baccaratRoom';
import { wakeBlackjack } from '../utils/blackjackRoom';
import { wakePoker } from '../utils/pokerRoom';

interface DurableStorage {
  get(key: string): Promise<unknown>;
  put(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<boolean>;
  list(options: { prefix?: string }): Promise<Map<string, unknown>>;
}

type Driver = Parameters<ReturnType<typeof useStorage>['mount']>[1];

/**
 * The running object's storage. Cloudflare can restart the object in the same
 * isolate, and the new one cannot touch the old one's storage ("Cannot perform
 * I/O on behalf of a different Durable Object"): the mounts read it per call.
 */
let current: DurableStorage | null = null;
const storage = () => {
  if (!current) throw new Error('Durable Object storage not ready');
  return current;
};

/** One mount of the object's storage; `prefix` keeps its keys apart from the other mounts'. */
function durableDriver(prefix = ''): Driver {
  return {
    name: 'durable-object',
    hasItem: async (key) => (await storage().get(prefix + key)) !== undefined,
    getItem: async (key) => (await storage().get(prefix + key)) ?? null,
    setItem: (key, value) => storage().put(prefix + key, value),
    removeItem: async (key) => void (await storage().delete(prefix + key)),
    getKeys: async (base) =>
      [...(await storage().list({ prefix: prefix + base || undefined })).keys()].map((key) => key.slice(prefix.length)),
  };
}

export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('cloudflare:durable:init', (_durable, { state }) => {
    const first = !current;
    current = (state as { storage: DurableStorage }).storage;
    useDurableState(state);
    // Mounted once: mounting again throws ("already mounted").
    if (!first) return;
    useStorage().mount('profiles', durableDriver());
    // Blackjack's tables, watchers and chat (server/utils/blackjackRoom.ts): the object sleeps and forgets
    // its memory. Not 'bj:', where the free game that came before kept tables of another shape.
    useStorage().mount('blackjack', durableDriver('bj2:'));
    // Poker's tables, watchers and chat (server/utils/pokerRoom.ts).
    useStorage().mount('poker', durableDriver('pk:'));
    // Baccarat's copies of its tables, watchers and chat (server/utils/baccaratRoom.ts).
    useStorage().mount('baccarat', durableDriver('bc:'));
    // The leaderboard (server/utils/stats.ts).
    useStorage().mount('stats', durableDriver('st:'));
    // The site's chat (server/utils/chat.ts).
    useStorage().mount('chat', durableDriver('ch:'));
    // Queens' watchers and what its players were last told (server/utils/queensRoom.ts).
    useStorage().mount('queens', durableDriver('qn:'));
  });
  // The object's one alarm is the card tables' clock: turns out of time, the next hand, a table to settle.
  nitro.hooks.hook('cloudflare:durable:alarm', async () => {
    await wakePoker();
    await wakeBlackjack();
    await wakeBaccarat();
  });
});
