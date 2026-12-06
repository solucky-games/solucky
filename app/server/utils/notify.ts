import { OPERATOR } from '../../app/utils/legal';
import { type Draw, drawMessage, isFollowable, type PushRecord, walletMessage, type WalletNews } from './push';
import { sendPush } from './webpush';

/**
 * Tells every browser that follows the drawn game the result, and deletes
 * the subscriptions their push service no longer knows. Returns null when
 * the site has no VAPID keys (draw notifications are off), or for a game
 * nobody can follow (the roulette).
 */
export async function notifyDraw(draw: Draw) {
  const config = useRuntimeConfig();
  const { vapidKey } = config.public;
  if (!vapidKey || !config.vapidPrivateKey || !isFollowable(draw.kind)) return null;

  const vapid = { publicKey: vapidKey, privateKey: config.vapidPrivateKey, subject: `mailto:${OPERATOR.email}` };
  const storage = useStorage<PushRecord>('push');
  // ponytail: one request sends to every subscriber at once; move to a queue past a few thousand.
  const results = await Promise.all(
    (await storage.getKeys()).map(async (key) => {
      const record = await storage.getItem(key);
      if (!record?.games.includes(draw.kind)) return 'skipped';
      const message = await drawMessage(draw, record.locale);
      const status = await sendPush(record.subscription, JSON.stringify(message), vapid, {
        ttl: 86_400,
        topic: message.tag,
      }).catch(() => 0);
      if (status === 404 || status === 410) {
        await storage.removeItem(key);
        return 'removed';
      }
      return status >= 200 && status < 300 ? 'sent' : 'failed';
    }),
  );
  const count = (result: string) => results.filter((r) => r === result).length;
  return { sent: count('sent'), removed: count('removed'), failed: count('failed') };
}

/**
 * Tells a player's browsers something about their own table or match: the
 * ones that turned those notifications on for that wallet (server/api/push).
 * Their move is only news for a minute. Does nothing without VAPID keys, and
 * never throws: the game goes on either way.
 */
export async function notifyWallet(wallet: string, news: WalletNews) {
  try {
    const config = useRuntimeConfig();
    const { vapidKey } = config.public;
    if (!vapidKey || !config.vapidPrivateKey) return;
    const vapid = { publicKey: vapidKey, privateKey: config.vapidPrivateKey, subject: `mailto:${OPERATOR.email}` };
    const storage = useStorage<PushRecord>('push');
    const keys = (await useStorage<string[]>('push').getItem(`w:${wallet}`)) ?? [];
    await Promise.all(
      keys.map(async (key) => {
        const record = await storage.getItem(key);
        if (record?.wallet !== wallet) return;
        const message = await walletMessage(news, record.locale);
        const status = await sendPush(record.subscription, JSON.stringify(message), vapid, {
          ttl: news.kind === 'turn' ? 60 : 3_600,
          topic: message.tag.slice(0, 32),
        }).catch(() => 0);
        if (status === 404 || status === 410) await storage.removeItem(key);
      }),
    );
  } catch {
    // A notification that cannot be sent is not worth a hand.
  }
}

// ponytail: in memory, so the Durable Object's sleep forgets and an invitation may reach a device twice; keep it in storage if that is abused.
const invited = new Set<string>();

/** Whether an invitation to table `id` may still reach `to` by push: once per table and player, whoever invites. */
export function pushInvite(id: string, to: string): boolean {
  const key = `${id}:${to}`;
  if (invited.has(key)) return false;
  invited.add(key);
  return true;
}
