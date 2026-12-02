/**
 * Profiles live in the live table's Durable Object storage on Cloudflare
 * (server/utils/profile.ts): one place, strongly consistent, so a username is
 * claimed once. On Node they are in .data/profiles (nuxt.config.ts).
 */
interface DurableStorage {
  get(key: string): Promise<unknown>;
  put(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<boolean>;
  list(options: { prefix?: string }): Promise<Map<string, unknown>>;
}

type Driver = Parameters<ReturnType<typeof useStorage>['mount']>[1];

function durableDriver(storage: DurableStorage): Driver {
  return {
    name: 'durable-object',
    hasItem: async (key) => (await storage.get(key)) !== undefined,
    getItem: async (key) => (await storage.get(key)) ?? null,
    setItem: (key, value) => storage.put(key, value),
    removeItem: async (key) => void (await storage.delete(key)),
    getKeys: async (base) => [...(await storage.list({ prefix: base || undefined })).keys()],
  };
}

export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('cloudflare:durable:init', (_durable, { state }) => {
    useStorage().mount('profiles', durableDriver((state as { storage: DurableStorage }).storage));
  });
});
