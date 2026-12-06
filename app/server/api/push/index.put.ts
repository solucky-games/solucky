import { parseProof, verifyProof } from '../../utils/profile';
import { parseGames, parseLocale, parseSubscription, type PushRecord, recordKey } from '../../utils/push';

/**
 * Sets the games a browser gets draw notifications for, in its language. No
 * games deletes what we keep for it. Nothing else is stored: no wallet, no
 * IP. Unless the player turns on notifications for their tables and matches
 * (`tables: true`, with their sign-in `proof`): then the browser is kept under
 * that wallet, so they can reach it (their move, a prize, an invitation),
 * until they turn them off.
 */
export default defineEventHandler(async (event) => {
  if (!useRuntimeConfig(event).public.vapidKey) throw createError({ statusCode: 404 });
  const body = await readBody<Record<string, unknown> | null>(event);
  const subscription = parseSubscription(body?.subscription);
  const games = parseGames(body?.games);
  if (!subscription || !games) throw createError({ statusCode: 400, statusMessage: 'Not a push subscription' });

  const storage = useStorage<PushRecord>('push');
  const wallets = useStorage<string[]>('push');
  const key = await recordKey(subscription.endpoint);
  const before = (await storage.getItem(key))?.wallet;
  // The tables' notifications are left as they were unless the request says so.
  let wallet = before;
  if (body?.tables === false) wallet = undefined;
  if (body?.tables === true) {
    const proof = parseProof(body.proof);
    if (!proof || !(await verifyProof(proof, getRequestURL(event).host)))
      throw createError({ statusCode: 401, statusMessage: 'Sign in again' });
    wallet = proof.address;
  }
  if (before && before !== wallet) {
    const kept = ((await wallets.getItem(`w:${before}`)) ?? []).filter((k) => k !== key);
    if (kept.length) await wallets.setItem(`w:${before}`, kept);
    else await wallets.removeItem(`w:${before}`);
  }
  if (wallet && wallet !== before) {
    // ponytail: read-then-write, so two devices subscribing in the same instant can lose one; the player toggles again.
    const kept = (await wallets.getItem(`w:${wallet}`)) ?? [];
    await wallets.setItem(`w:${wallet}`, [...kept.filter((k) => k !== key), key].slice(-8));
  }

  if (games.length || wallet)
    await storage.setItem(key, { subscription, games, locale: parseLocale(body?.locale), ...(wallet && { wallet }) });
  else await storage.removeItem(key);
  return { games, tables: !!wallet };
});
