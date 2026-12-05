import { nameOf, type Who } from '~/utils/profile';

/** The profiles looked up this page load, by address (only those with a name). */
const known = shallowReactive(new Map<string, Who>());
/** Addresses already asked for, and those waiting for the next batch. */
const asked = new Set<string>();
let waiting: string[] = [];

/** One request per 100 addresses asked for in the same tick (`MAX_IDS` on the server). */
async function lookUp() {
  const ids = waiting;
  waiting = [];
  for (let i = 0; i < ids.length; i += 100) {
    const found = await $fetch<Who[]>('/api/profiles', { method: 'POST', body: ids.slice(i, i + 100) }).catch(() => []);
    for (const who of found) known.set(who.a, who);
  }
}

function ask(address: string) {
  if (import.meta.server || !address || asked.has(address)) return;
  asked.add(address);
  if (waiting.push(address) === 1) setTimeout(lookUp, 0);
}

/**
 * Players' names for the addresses a page shows: `@name` once their profile
 * is in, the short address until then and for those without one. Nothing is
 * looked up on the server, so the first render matches the page's HTML.
 */
export function useWho() {
  return {
    named(address: string, size = 4): string {
      ask(address);
      return nameOf(known.get(address)?.name, address, size);
    },
  };
}
