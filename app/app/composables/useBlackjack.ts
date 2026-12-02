import type { BlackjackHand, BlackjackView } from '~/utils/blackjack';

/**
 * Your blackjack table, head to head (server/utils/blackjack.ts), over the
 * live socket (useLive): `view` is null away from a table, `{ q: true }`
 * while waiting for an opponent, else the hand as you see it, with `seconds`
 * left for the move. When the opponent's time is up, this page tells the
 * server, which stands them. A dropped socket forfeits the hand on the
 * server, so the view clears; leaving the page leaves the table.
 */
export function useBlackjack() {
  const { status, onEvent } = useLive();
  const view = shallowRef<BlackjackView | null>(null);
  const hand = computed<BlackjackHand | null>(() => (view.value && !('q' in view.value) ? view.value : null));
  const seconds = ref(0);
  let deadline = 0;
  let nudged = 0;

  const send = (a: string) => sendLive({ t: 'bj', a });

  function tick() {
    const left = deadline - Date.now();
    seconds.value = hand.value?.turn ? Math.max(0, Math.ceil(left / 1000)) : 0;
    if (hand.value?.turn === 'them' && left < -500 && Date.now() - nudged > 3_000) {
      nudged = Date.now();
      send('late');
    }
  }

  const stop = onEvent((event) => {
    if (event.t !== 'bj') return;
    view.value = event.v;
    deadline = Date.now() + (hand.value?.ms ?? 0);
    tick();
  });
  watch(status, (now) => {
    if (now !== 'live') view.value = null;
  });

  let timer: ReturnType<typeof setInterval> | undefined;
  onMounted(() => (timer = setInterval(tick, 250)));
  onBeforeUnmount(() => {
    stop();
    clearInterval(timer);
    if (view.value) send('leave');
  });

  return {
    status,
    view: readonly(view),
    hand,
    seconds: readonly(seconds),
    find: () => {
      const proof = currentProof();
      sendLive({ t: 'bj', a: 'join', ...(proof && { proof }) });
    },
    hit: () => sendLive({ t: 'bj', a: 'hit', n: hand.value?.you.length }),
    stand: () => send('stand'),
    again: () => send('again'),
    leave: () => {
      send('leave');
      view.value = null;
    },
  };
}
