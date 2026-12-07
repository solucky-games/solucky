import { countryFromBytes } from '@solucky/client';

/** One line of the table's live feed. */
export interface FeedItem {
  key: string;
  kind: 'join' | 'ticket';
  cc: string | null;
  at: number;
  owner?: string;
  number?: number;
  /** A roulette bet: how many numbers it stakes. */
  count?: number;
  mine?: boolean;
}

const FEED_SIZE = 16;

const feed = shallowRef<FeedItem[]>([]);
let started = false;

function push(item: FeedItem) {
  feed.value = [item, ...feed.value].slice(0, FEED_SIZE);
}

/**
 * What happens at the table, as it happens: players joining (from the live
 * socket) and tickets landing (from the chain, so they are real), for the
 * ticker on the play page. The toasts, for the whole site, are AppLive's.
 */
export function useTableFeed() {
  const { tickets, bets, kind, period, loading, reloadRound } = useLottery();
  const { address } = useWallet();
  const live = useLive();

  if (import.meta.client && !started) {
    started = true;
    effectScope(true).run(() => {
      live.onEvent((event) => {
        // Someone's tickets in this game just confirmed: read the round now, not at the next poll.
        if (event.t === 'bet') {
          if (event.g === kind.value) void reloadRound().catch(() => {});
          return;
        }
        const cc = event.t === 'join' ? event.peer.cc : event.t === 'login' ? event.who.cc : undefined;
        if (cc !== undefined) push({ key: `join:${Date.now()}:${Math.random()}`, kind: 'join', cc, at: Date.now() });
      });

      // Tickets: everything already in the round when the page loads is the
      // baseline; anything after that just happened (utils/feed.ts).
      const freshTickets = ticketWatcher();
      watch(
        [tickets, () => `${kind.value}:${period.value}`, loading],
        ([list, round, isLoading]) => {
          if (isLoading) return;
          for (const ticket of freshTickets(list, round)) {
            push({
              key: `ticket:${ticket.address}`,
              kind: 'ticket',
              cc: countryFromBytes(ticket.data.country),
              at: Date.now(),
              owner: ticket.data.owner,
              number: ticket.data.number,
              mine: ticket.data.owner === address.value,
            });
          }
        },
        { immediate: true },
      );
      // The roulette: a player's first stake of the round, with one of its numbers and how many it covers.
      const freshBets = ticketWatcher();
      watch(
        [bets, () => `${kind.value}:${period.value}`, loading],
        ([list, round, isLoading]) => {
          if (isLoading) return;
          for (const bet of freshBets(list, round)) {
            push({
              key: `bet:${bet.address}`,
              kind: 'ticket',
              cc: countryFromBytes(bet.data.country),
              at: Date.now(),
              owner: bet.data.owner,
              number: bet.data.stakes.findIndex((stake) => stake > 0n),
              count: bet.data.stakes.filter((stake) => stake > 0n).length,
              mine: bet.data.owner === address.value,
            });
          }
        },
        { immediate: true },
      );
    });
  }

  return { feed: readonly(feed) };
}
