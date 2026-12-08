<script setup lang="ts">
import { type Address, isAddress } from '@solana/kit';
import { armyOf, inCheck, kindOf, kingSquare, MatchResult, MatchStatus, Piece, seatOf } from '@solucky/client';

/**
 * A Queens match: the board between the two seats and their clocks. A
 * seated player picks a piece, then one of the squares it may go to; anyone
 * else watches. Under the board: offering a draw and resigning while it is
 * played, then the result, what it paid, and a rematch.
 */
const { t } = useI18n();
const chipsText = useChipsText();
const { named } = useWho();
const route = useRoute();
const localePath = useLocalePath();
const title = computed(() => `${t('games.queens.name')} · S☉Lucky`);
useSeoMeta({ title, ogTitle: title, robots: 'noindex' });

const address = computed(() => {
  const param = String(route.params.match ?? '');
  return isAddress(param) ? (param as Address) : null;
});
const table = useQueensMatch(address);
const { match, missing, error, busy, seat, board, moves, unsent, myTurn, playing, clocks, startsIn, rematch } = table;
const lobby = useQueens({ watching: false });
const NOBODY = '11111111111111111111111111111111';
const wallet = lobby.wallet;

/** The board is seen from your seat, or from the opener's when watching. */
const view = computed(() => seat.value ?? 0);
const flat = ref(false);
const { look, set: setLook } = useQueensLook();
const pieceSets = computed(() => QUEENS_PIECE_SETS.map((value) => ({ value, label: t(`queens.styles.${value}`) })));
const boardLooks = computed(() => QUEENS_BOARDS.map((value) => ({ value, label: t(`queens.styles.${value}`) })));
const pieces = computed({ get: () => look.pieces, set: (pieces) => setLook({ pieces }) });
const boardLook = computed({ get: () => look.board, set: (board) => setLook({ board }) });
const selected = ref<number | null>(null);
const targets = computed(() => moves.value.filter((m) => m.from === selected.value).map((m) => m.to));
const last = computed(() => (match.value && match.value.plies > 0 ? Array.from(match.value.lastMove) : []));
watch(myTurn, () => (selected.value = null));
/** The king in check, on the board as shown: after your move on its way, it is the other side's turn. */
const checked = computed(() => {
  const data = match.value;
  if (!data || !board.value || !playing.value) return null;
  const turn = unsent.value ? 1 - data.turn : data.turn;
  return inCheck(board.value, turn) ? kingSquare(board.value, turn) : null;
});

// A move lands: your turn rings, any other move clicks; a win plays its tune.
const sound = useSound();
watch(
  () => match.value?.plies,
  (plies, before) => {
    if (plies === undefined || before === undefined || plies <= before) return;
    sound.play(myTurn.value ? 'turn' : 'click');
  },
);
watch(
  () => match.value?.result,
  (result, before) => {
    const mine = seat.value === 0 ? MatchResult.Seat0 : MatchResult.Seat1;
    if (before !== undefined && result !== before && seat.value !== null && result === mine) sound.play('win');
  },
);

function pick(square: number) {
  if (!myTurn.value || !board.value) return;
  if (selected.value !== null && targets.value.includes(square)) {
    const from = selected.value;
    selected.value = null;
    void table.move(from, square);
    return;
  }
  const piece = board.value[square]!;
  const own = kindOf(piece) !== Piece.Empty && seatOf(piece) === seat.value;
  selected.value = own && moves.value.some((m) => m.from === square) ? square : null;
}

const status = computed(() => match.value?.status);
const over = computed(() => status.value !== undefined && status.value >= MatchStatus.Over);
const seats = computed(() => {
  const data = match.value;
  if (!data) return [];
  const dealt = data.status >= MatchStatus.Playing;
  // The other seat on top, yours (or the opener's) under the board.
  return [1 - view.value, view.value].map((s) => ({
    seat: s,
    player: data.players[s]!,
    army: dealt ? armyOf(data, s) : null,
    clock: clocks.value[s]!,
    running: playing.value && data.turn === s && startsIn.value === 0,
    you: seat.value === s,
    won: data.result === (s === 0 ? MatchResult.Seat0 : MatchResult.Seat1),
  }));
});

const headline = computed(() => {
  const data = match.value;
  if (!data) return '';
  if (data.status === MatchStatus.Waiting) return t('queens.waiting');
  if (data.status === MatchStatus.Dealing) return t('queens.dealing');
  if (!over.value) {
    if (startsIn.value > 0) return t('queens.startsIn', { n: Math.ceil(startsIn.value / 1000) });
    const check = checked.value !== null ? ` · ${t('queens.check')}` : '';
    if (seat.value === null) return t('queens.inPlay', { n: data.plies }) + check;
    if (unsent.value) return t('queens.sending') + check;
    return (data.turn === seat.value ? t('queens.yourMove') : t('queens.theirMove')) + check;
  }
  if (data.result === MatchResult.Draw) return t('queens.drawn');
  if (seat.value === null)
    return t('queens.wonBy', {
      player: named(data.players[data.result === MatchResult.Seat0 ? 0 : 1]!),
      amount: chipsText(data.payout),
    });
  const won = data.result === (seat.value === 0 ? MatchResult.Seat0 : MatchResult.Seat1);
  return won
    ? t('queens.youWon', { amount: chipsText(data.payout) })
    : t('queens.youLost', { amount: chipsText(data.stake) });
});
const offered = computed(() => match.value?.drawOffer ?? 0);
const theirOffer = computed(() => seat.value !== null && offered.value === 2 - seat.value);
const myOffer = computed(() => seat.value !== null && offered.value === 1 + seat.value);

const confirmResign = ref(false);
async function resign() {
  confirmResign.value = false;
  await table.resign();
}

async function cancel() {
  if (await table.cancel()) await navigateTo(localePath('/queens'));
}

/** While you wait for anyone, someone else waiting in the same mode: one of you joins the other. */
const elsewhere = computed(() => {
  const data = match.value;
  return data?.status === MatchStatus.Waiting && seat.value === 0 && data.players[1] === NOBODY
    ? lobby.waitingIn({ stake: data.stakeTier, time: data.timeTier })
    : null;
});
if (import.meta.client) {
  const timer = setInterval(() => {
    if (match.value?.status === MatchStatus.Waiting && seat.value === 0 && !lobby.busy.value) void lobby.refresh();
  }, 3_000);
  onScopeDispose(() => clearInterval(timer));
}
async function swap() {
  const next = elsewhere.value && address.value && (await lobby.joinMatch(elsewhere.value, address.value));
  if (next) await navigateTo(localePath(`/queens/${next}`));
}

/** A rematch: the same mode, kept for the other player. Whoever asks second joins the first's. */
async function askRematch() {
  const data = match.value;
  if (!data || seat.value === null) return;
  const waiting = rematch.value;
  const next =
    waiting && waiting.data.players[0] !== wallet.value
      ? await lobby.joinMatch(waiting)
      : (waiting?.address ??
        (await lobby.openMatch({ stake: data.stakeTier, time: data.timeTier }, data.players[1 - seat.value]!)));
  if (next) await navigateTo(localePath(`/queens/${next}`));
}

/** A match kept for you, or open to anyone, that you came to by its link. */
const canJoin = computed(() => {
  const data = match.value;
  return (
    !!data &&
    !!wallet.value &&
    data.status === MatchStatus.Waiting &&
    data.players[0] !== wallet.value &&
    (data.players[1] === wallet.value || data.players[1] === NOBODY)
  );
});
async function join() {
  if (match.value && address.value) {
    await lobby.joinMatch({ address: address.value, data: match.value } as Parameters<typeof lobby.joinMatch>[0]);
    await table.refresh();
  }
}
</script>

<template>
  <UContainer class="max-w-2xl space-y-4 py-6 sm:py-10">
    <div class="flex items-center justify-between gap-3">
      <UButton
        :to="localePath('/queens')"
        color="neutral"
        variant="ghost"
        icon="i-lucide-arrow-left"
        :label="t('queens.lobby')"
      />
      <div v-if="board" class="flex items-center gap-1">
        <ShareButton />
        <ClientOnly>
          <WalletNotifyButton />
        </ClientOnly>
        <UPopover v-if="!flat" :content="{ align: 'end', sideOffset: 8 }">
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-palette"
            :aria-label="t('queens.styles.label')"
            :title="t('queens.styles.label')"
          />
          <template #content>
            <div class="flex gap-6 p-4 text-sm">
              <UFormField :label="t('queens.styles.pieces')">
                <URadioGroup v-model="pieces" :items="pieceSets" />
              </UFormField>
              <UFormField :label="t('queens.styles.board')">
                <URadioGroup v-model="boardLook" :items="boardLooks" />
              </UFormField>
            </div>
          </template>
        </UPopover>
        <UButton
          color="neutral"
          variant="ghost"
          :icon="flat ? 'i-lucide-box' : 'i-lucide-grid-3x3'"
          :label="flat ? t('queens.view3d') : t('queens.viewFlat')"
          @click="flat = !flat"
        />
      </div>
    </div>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-cloud-off"
      class="shadow-(--neu-in-sm)"
      :title="error"
    />
    <UAlert
      v-if="!address || missing"
      color="neutral"
      variant="subtle"
      icon="i-lucide-info"
      class="shadow-(--neu-in-sm)"
      :title="t('queens.gone')"
    />

    <template v-if="match">
      <p class="text-center text-sm text-muted">
        {{ t('queens.stakes', { amount: chipsText(match.stake), pot: chipsText(match.stake * 2n) }) }}
      </p>
      <QueensSeat v-if="seats[0]" v-bind="seats[0]" :dark="seats[0].seat === 1" />

      <div v-if="board && status !== MatchStatus.Waiting && status !== MatchStatus.Dealing" class="relative">
        <ClientOnly>
          <LazyQueensBoard
            v-if="!flat"
            :board="board"
            :seat="view"
            :selected="selected"
            :targets="targets"
            :last="last"
            :check="checked"
            @pick="pick"
            @unsupported="flat = true"
          />
        </ClientOnly>
        <!-- The same board as buttons: the flat view, and under the 3D one for keyboards and screen readers. -->
        <QueensGrid
          :class="{ 'sr-only': !flat }"
          :board="board"
          :seat="view"
          :selected="selected"
          :targets="targets"
          :last="last"
          :check="checked"
          :disabled="!myTurn"
          @pick="pick"
        />
      </div>

      <p class="text-lucky text-center text-2xl font-light" role="status" data-testid="queens-status">{{ headline }}</p>
      <p v-if="over" class="text-center text-sm text-muted">
        {{ t(`queens.reasons.${QUEENS_REASON_KEYS[match.reason]}`) }}
      </p>

      <QueensSeat v-if="seats[1]" v-bind="seats[1]" :dark="seats[1].seat === 1" />

      <!-- On a phone, a draw or resignation stays at the bottom of the screen while you play (main.css lifts what floats there). -->
      <div
        class="space-y-2"
        :class="{
          'buy-bar max-lg:sticky max-lg:bottom-[calc(var(--app-dock)+0.75rem)] max-lg:z-30 max-lg:rounded-[2rem] max-lg:bg-default max-lg:p-3 max-lg:shadow-(--neu)':
            playing && seat !== null,
        }"
      >
        <div class="flex flex-wrap items-center justify-center gap-3">
          <template v-if="status === MatchStatus.Waiting">
            <UButton
              v-if="elsewhere"
              :label="`${t('queens.someoneWaits')} · ${t('queens.join', { amount: chipsText(match.stake) })}`"
              :loading="lobby.busy.value"
              @click="swap"
            />
            <UButton
              v-if="seat === 0"
              color="neutral"
              variant="soft"
              :label="t('queens.cancel')"
              :loading="busy"
              @click="cancel"
            />
            <UButton
              v-else-if="canJoin"
              :label="t('queens.join', { amount: chipsText(match.stake) })"
              :loading="lobby.busy.value"
              @click="join"
            />
          </template>
          <template v-else-if="playing && seat !== null">
            <UButton
              color="neutral"
              variant="soft"
              icon="i-lucide-handshake"
              :label="theirOffer ? t('queens.acceptDraw') : myOffer ? t('queens.drawOffered') : t('queens.offerDraw')"
              :disabled="busy || myOffer"
              @click="table.offerDraw()"
            />
            <UButton
              v-if="!confirmResign"
              color="neutral"
              variant="soft"
              icon="i-lucide-flag"
              :label="t('queens.resign')"
              :disabled="busy"
              @click="confirmResign = true"
            />
            <UButton
              v-else
              color="error"
              icon="i-lucide-flag"
              :label="t('queens.resignSure')"
              :disabled="busy"
              @click="resign"
            />
          </template>
          <UButton
            v-else-if="over && seat !== null"
            icon="i-lucide-rotate-ccw"
            :label="rematch && rematch.data.players[0] !== wallet ? t('queens.acceptRematch') : t('queens.rematch')"
            :loading="lobby.busy.value"
            @click="askRematch"
          />
        </div>
        <p v-if="theirOffer && playing" class="draw-offer text-center text-sm text-primary" role="status">
          {{ t('queens.drawOfferedYou') }}
        </p>
      </div>
    </template>
  </UContainer>
</template>
