/**
 * Profiles live in the live table's Durable Object storage on Cloudflare
 * (server/utils/profile.ts): one place, strongly consistent, so a username is
 * claimed once. On Node they are in .data/profiles (nuxt.config.ts). So are
 * blackjack's tables (server/utils/blackjack.ts), which on Node stay in memory.
 */
interface DurableStorage {
  get(key: string): Promise<unknown>;
  put(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<boolean>;
  list(options: { prefix?: string }): Promise<Map<string, unknown>>;
}

type Driver = Parameters<ReturnType<typeof useStorage>['mount']>[1];

/** One mount of the object's storage; `prefix` keeps its keys apart from the other mounts'. */
function durableDriver(storage: DurableStorage, prefix = ''): Driver {
  return {
    name: 'durable-object',
    hasItem: async (key) => (await storage.get(prefix + key)) !== undefined,
    getItem: async (key) => (await storage.get(prefix + key)) ?? null,
    setItem: (key, value) => storage.put(prefix + key, value),
    removeItem: async (key) => void (await storage.delete(prefix + key)),
    getKeys: async (base) =>
      [...(await storage.list({ prefix: prefix + base || undefined })).keys()].map((key) => key.slice(prefix.length)),
  };
}

export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('cloudflare:durable:init', (_durable, { state }) => {
    const { storage } = state as { storage: DurableStorage };
    useStorage().mount('profiles', durableDriver(storage));
    // Blackjack's tables (server/utils/blackjack.ts): the object sleeps and forgets its memory.
    useStorage().mount('blackjack', durableDriver(storage, 'bj:'));
  });
});
