<script setup lang="ts">
import { flagEmoji, GAME_SLUGS, GameKind } from '@solucky/client';

import type { Who } from '~/utils/profile';

// The whole site's live toasts, on every page: visitors arriving (batched),
// players signing up and in, bets read on-chain, wins just paid, and a Queens
// challenge for this wallet (useLive).
// Your own news is skipped: your bets already have the transaction's toast.
// Sound: a short tick for others' bets. The long pot sound is only for your
// own win (DrawReveal, the roulette's table), never for someone else's news.

/** Joins this close together share one toast. */
const JOIN_BATCH_MS = 4_000;
/** At most one bet toast this often. */
const BET_TOAST_MS = 2_500;

const { t } = useI18n();
const chipsText = useChipsText();
const live = useLive();
const toast = useToast();
const sound = useSound();
const { address } = useWallet();
const { isMuted } = useMuted();
const localePath = useLocalePath();

const name = (who: Who) => `${flagEmoji(who.cc)} ${nameOf(who.name, who.a)}`;
const avatar = (who: Who) => ({ src: avatarSrc(who), alt: '', ui: { image: '[image-rendering:pixelated]' } });
const game = (kind: number) => t(`games.${GAME_SLUGS[kind as keyof typeof GAME_SLUGS]}.name`);

let batch: { id: string | number; flags: string[]; until: number } | null = null;
let lastBet = 0;

function joined(cc: string | null, online: number) {
  const now = Date.now();
  if (batch && now < batch.until) {
    batch.flags.push(flagEmoji(cc));
    batch.until = now + JOIN_BATCH_MS;
    const count = batch.flags.length;
    toast.update(batch.id, {
      title: t('live.joinedMany', { n: count }, count),
      description: `${batch.flags.slice(-8).join(' ')} · ${t('live.hereNow', { n: online })}`,
    });
    return;
  }
  const shown = toast.add({
    title: `${flagEmoji(cc)} ${t('live.joinedOne')}`,
    description: t('live.hereNow', { n: online }),
    icon: 'i-lucide-user-round-plus',
    color: 'secondary',
    duration: 4_500,
    ui: { root: 'table-toast table-toast-join' },
  });
  batch = { id: shown.id, flags: [flagEmoji(cc)], until: now + JOIN_BATCH_MS };
}

const stop = live.onEvent((event) => {
  if ('who' in event && event.who.a === address.value) return;
  switch (event.t) {
    case 'join':
      joined(event.peer.cc, event.online);
      break;
    case 'login':
      toast.add({
        title: t('live.login', { who: name(event.who) }),
        description: t('live.hereNow', { n: event.online }),
        avatar: avatar(event.who),
        color: 'secondary',
        duration: 4_500,
        ui: { root: 'table-toast table-toast-join' },
      });
      break;
    case 'signup':
      toast.add({
        title: t('live.signup', { who: name(event.who) }),
        avatar: avatar(event.who),
        color: 'secondary',
        duration: 6_000,
        ui: { root: 'table-toast table-toast-join' },
      });
      break;
    case 'play': {
      const now = Date.now();
      if (now - lastBet < BET_TOAST_MS) break;
      lastBet = now;
      sound.play('click');
      const [number] = event.n;
      toast.add({
        title:
          event.n.length === 1
            ? t('live.locked', { who: name(event.who), number: formatNumber(number!) })
            : t('live.lockedMany', { who: name(event.who), n: event.n.length }),
        description: `${game(event.g)} · ${t(event.g === GameKind.Roulette ? 'live.potBets' : 'live.potNow', { pot: chipsText(BigInt(event.pot)), n: event.count }, event.count)}`,
        avatar: avatar(event.who),
        color: 'primary',
        duration: 5_000,
        ui: { root: 'table-toast' },
      });
      break;
    }
    case 'qc':
      if (event.to !== address.value || isMuted(event.from.a)) break;
      toast.add({
        title: t('live.challenged', { who: name(event.from) }),
        description: t('games.queens.name'),
        avatar: avatar(event.from),
        color: 'primary',
        duration: 15_000,
        actions: [{ label: t('live.seeChallenge'), to: localePath(`/queens/${event.m}`), color: 'primary' }],
        ui: { root: 'table-toast' },
      });
      break;
    case 'win':
      toast.add({
        title: t('live.won', { who: name(event.who), amount: chipsText(BigInt(event.payout)) }),
        description: t('live.wonWith', { game: game(event.g), number: formatNumber(event.number) }),
        avatar: avatar(event.who),
        color: 'success',
        duration: 8_000,
        ui: { root: 'table-toast table-toast-win' },
      });
      break;
  }
});
onBeforeUnmount(stop);
</script>

<template>
  <span hidden />
</template>

<style>
/*
 * The table's toasts: a lit edge of the news' color at the start. Not
 * scoped: toasts render in the app's toaster.
 */
.table-toast {
  --tint: var(--ui-primary);
  border-inline-start: 3px solid var(--tint);
}

.table-toast-join {
  --tint: var(--ui-secondary);
}

.table-toast-win {
  --tint: var(--ui-success);
}
</style>
