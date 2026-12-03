/**
 * End-to-end check on a local Surfpool network (https://surfpool.run), whose
 * clock can be moved forward. It never runs against a remote cluster.
 *
 *   surfpool start --offline --no-deploy
 *   SOLANA_RPC_URL=http://127.0.0.1:8899 bun run e2e
 *
 * Loads the program from `target/deploy` if needed. Three fresh players bet
 * at the roulette, buy tickets in the daily and hourly lotteries and guesses
 * in Guess the number, the clock jumps past midnight UTC, the crank settles
 * everything, and the script checks the draws, the payouts (80% of a lottery
 * pot; half a roulette round's bets, split by its top stakes), the fees, the
 * carries and the rent refunds. Then two of them play a hand of baccarat,
 * which the crank deals, and the last round of a Sunday pays the roulette's
 * weekly pot. CI runs it on every push.
 */
import { type Address, fetchEncodedAccount, generateKeyPairSigner, type TransactionSigner } from '@solana/kit';
import { fetchSysvarClock } from '@solana/sysvars';
import {
  BACCARAT,
  carryFor,
  carryInFor,
  closestNumber,
  closestStaked,
  computeRandomness,
  countryToBytes,
  DAY_MS,
  decodeRound,
  describeError,
  drawnNumber,
  feeFor,
  fetchBets,
  fetchBoard,
  fetchRoundTickets,
  cancelTableInstruction,
  findRoundPda,
  findTablePda,
  findTicketPda,
  GameKind,
  getCloseTicketInstruction,
  getPlaceBetsWithAccountsInstruction,
  handTotal,
  hitsWeekly,
  Outcome,
  Side,
  TableStatus,
  tableSplit,
  guessOutcome,
  type LotteryKind,
  MINUTE_MS,
  periodOf,
  prizeFor,
  roundNumbers,
  RoundStatus,
  stakeEntries,
  weekendMinutesLeft,
  weeklyFor,
} from '@solucky/client';

import { clientFor, gamePda, GAMES, log, PROGRAM_ADDRESS, roundLabel } from './lib';
import { settleRounds, settleTables } from './settle';
import { assertLocalRpc, fund, localOperator, prepareLocalnet, SOL, timeTravel } from './surfnet';

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`E2E failed: ${message}`);
  log(`✔ ${message}`);
}

assertLocalRpc();
const operator = await localOperator();
const admin = clientFor(operator);
const balance = async (address: Address) => (await admin.rpc.getBalance(address).send()).value;
const roundPda = (kind: number, period: number) =>
  findRoundPda({ kind, period }, { programAddress: PROGRAM_ADDRESS }).then(([address]) => address);
const fetchGame = async (kind: number) => (await admin.solucky.accounts.game.fetch(await gamePda(kind))).data;
const fetchRound = async (address: Address) => {
  const account = await fetchEncodedAccount(admin.rpc, address);
  if (!account.exists) throw new Error(`E2E failed: no round at ${address}`);
  return { ...decodeRound(account).data, numbers: roundNumbers(account.data) };
};
const setMaxNumber = (maxNumber: number) =>
  admin.solucky.instructions
    .updateConfig({ authority: operator, authorityArg: null, treasury: null, maxNumber, paused: null })
    .sendTransaction();

// 1. The program, its config and the four games are in place.
const config = await prepareLocalnet(operator);
const { treasury, maxNumber } = config.data;
const games = await Promise.all(GAMES.map(fetchGame));
check(
  games.every((g) => g.ticketPrice > 0n),
  'program, config and the four games are set up',
);

// 2. Three players buy tickets in the lotteries on sale, from the top of a
// minute, so the roulette's round stays on sale while they do.
const players: TransactionSigner[] = await Promise.all([1, 2, 3].map(() => generateKeyPairSigner()));
const [alice, bob, carol] = players as [TransactionSigner, TransactionSigner, TransactionSigner];
await Promise.all(players.map((p) => fund(admin, p.address, 5n * SOL)));
const clock = async () => Number((await fetchSysvarClock(admin.rpc)).unixTimestamp) * 1000;
await timeTravel((periodOf(GameKind.Roulette, await clock()) + 1) * MINUTE_MS + 1_000);
const now = await clock();

function buy(player: TransactionSigner, kind: number, period: number, number: number, country: string | null = 'ES') {
  return clientFor(player)
    .solucky.instructions.buyTicket({
      buyer: player,
      kind,
      period,
      number,
      country: countryToBytes(country),
      maxPrice: games[kind]!.ticketPrice,
    })
    .sendTransaction();
}

/** Stakes lamports by number at the roulette, in its round on sale. */
async function bet(player: TransactionSigner, period: number, slip: Map<number, bigint>) {
  const client = clientFor(player);
  await client.sendTransaction([
    await getPlaceBetsWithAccountsInstruction(
      { buyer: player, period, bets: stakeEntries(slip), country: countryToBytes('PT') },
      { programAddress: PROGRAM_ADDRESS },
    ),
  ]);
}

// The roulette first, while its minute is young. Alice and Bob end level on
// 5, Bob in two bets; Carol is below them there, with the minimum bet spread
// over red, the 50 odd numbers. So an odd number always wins: 5 for Alice
// and Bob to split, any other for Carol.
const minBet = games[GameKind.Roulette]!.ticketPrice;
const spin = { kind: GameKind.Roulette, period: periodOf(GameKind.Roulette, now) };
const spinAddress = await roundPda(spin.kind, spin.period);
const red = new Map(Array.from({ length: 50 }, (_, i) => [2 * i + 1, minBet / 50n] as const));
await bet(alice, spin.period, new Map([[5, 2n * minBet]]));
await bet(bob, spin.period, new Map([[5, minBet]]));
await bet(carol, spin.period, red);
await bet(bob, spin.period, new Map([[5, minBet]]));
const staked = 5n * minBet;
const boardBefore = (await fetchBoard(admin.rpc, spinAddress))!;
check(
  boardBefore.top[5] === 2n * minBet && boardBefore.ties[5] === 2 && boardBefore.top[7] === minBet / 50n,
  `${roundLabel(spin)}: the board keeps the top stake on each number, and who shares it`,
);
check((await fetchRound(spinAddress)).pot === staked, `${roundLabel(spin)}: the pot holds every stake`);
const betRents = new Map(
  (await fetchBets(admin.rpc, { round: spinAddress }, PROGRAM_ADDRESS)).map((b) => [b.data.owner, b.lamports] as const),
);
check(betRents.size === 3, `${roundLabel(spin)}: each player has one bet`);

const base = Math.floor(Math.random() * (maxNumber - 2_000));
const lotteries = [
  { kind: GameKind.Daily as LotteryKind, numbers: [7, 77, 42, 1_000].map((n) => base + n) },
  { kind: GameKind.Hourly as LotteryKind, numbers: [3, 1_500].map((n) => base + n) },
].map(({ kind, numbers }) => ({ kind, period: periodOf(kind, now), numbers }));

for (const lottery of lotteries) {
  const address = await roundPda(lottery.kind, lottery.period);
  const before = await admin.solucky.accounts.round.fetchMaybe(address);
  const soldBefore = before.exists ? before.data.ticketCount : 0;
  log(`playing ${roundLabel(lottery)} (${soldBefore} tickets already sold)`);
  for (const [i, number] of lottery.numbers.entries()) {
    await buy(players[i % players.length]!, lottery.kind, lottery.period, number, i === 3 ? null : 'JP');
  }
  const round = await fetchRound(address);
  check(round.ticketCount === soldBefore + lottery.numbers.length, `${roundLabel(lottery)}: the tickets were added`);
  check(
    round.pot === round.ticketPrice * BigInt(round.ticketCount),
    `${roundLabel(lottery)}: the pot holds every ticket price`,
  );
  check(
    round.numbers.length === round.ticketCount && round.numbers.every((n, i) => i === 0 || round.numbers[i - 1]! < n),
    `${roundLabel(lottery)}: the round keeps its numbers sorted`,
  );
}

const daily = lotteries.find((lottery) => lottery.kind === GameKind.Daily)!;
const duplicate = await buy(bob, daily.kind, daily.period, daily.numbers[0]!).then(
  () => null,
  (error: unknown) => describeError(error),
);
check(duplicate?.startsWith('Someone already holds this number'), 'a number can only be sold once per round');

// 3. Guess the number. In a fresh round with numbers 0 and 1 only, two
// guesses cover every number, so the check must find it. Only the authority
// can narrow the numbers, and only a round that is not open yet takes it.
const guessPeriod = games[GameKind.Guess]!.currentRound;
const guessAddress = await roundPda(GameKind.Guess, guessPeriod);
const forceHit =
  config.data.authority === operator.address && !(await admin.solucky.accounts.round.fetchMaybe(guessAddress)).exists;
if (forceHit) {
  await setMaxNumber(1);
  await buy(alice, GameKind.Guess, guessPeriod, 0);
  await buy(carol, GameKind.Guess, guessPeriod, 1);
  await setMaxNumber(maxNumber);
} else {
  log(`guess ${guessPeriod}: checking one guess without forcing a hit`);
  await buy(alice, GameKind.Guess, guessPeriod, base + 5);
}

// 4. Jump just past midnight UTC and settle everything with the crank.
await timeTravel((periodOf(GameKind.Daily, now) + 1) * DAY_MS + 2_000);
const carriesBefore = (await Promise.all(GAMES.map(fetchGame))).map((g) => g.carry);
const treasuryBefore = await balance(treasury);
const balancesBefore = await Promise.all(players.map((p) => balance(p.address)));

for (let pass = 0; ; pass++) {
  if ((await settleRounds(admin)) === 0) break;
  if (pass > 40) throw new Error('E2E failed: the rounds did not settle');
  await Bun.sleep(1_000);
}

// 5. The closest number won 80% of each lottery pot, and anyone can redo the draw.
const won = new Map<Address, bigint>();
let fees = 0n;
for (const lottery of lotteries) {
  const label = roundLabel(lottery);
  const address = await roundPda(lottery.kind, lottery.period);
  const round = await fetchRound(address);
  check(round.status === RoundStatus.Settled, `${label}: settled`);
  const carry = carriesBefore[lottery.kind]!;
  const carryIn = carryInFor(lottery.kind, carry);
  const pot = round.ticketPrice * BigInt(round.ticketCount) + carryIn;
  check(round.pot === pot, `${label}: the pot took the carry of the game's last round`);
  check(
    round.payout === prizeFor(pot) && round.fee === feeFor(pot, round.feeBps),
    `${label}: 80% to the winner, the fee to the house`,
  );
  check(
    (await fetchGame(lottery.kind)).carry === carry - carryIn + carryFor(pot, round.feeBps),
    `${label}: the rest carries over to the next round`,
  );
  const randomness = await computeRandomness({
    entropy: round.entropy,
    slotHash: round.slotHash,
    slot: round.drawSlot,
    round: address,
  });
  check(Buffer.from(randomness).equals(Buffer.from(round.randomness)), `${label}: the draw recomputes off-chain`);
  check(drawnNumber(randomness, round.maxNumber) === round.drawnNumber, `${label}: the drawn number matches`);
  check(closestNumber(round.numbers, round.drawnNumber) === round.winningNumber, `${label}: the closest number won`);
  const [ticket] = await findTicketPda(
    { round: address, number: round.winningNumber },
    { programAddress: PROGRAM_ADDRESS },
  );
  check(
    round.winner === (await admin.solucky.accounts.ticket.fetch(ticket)).data.owner,
    `${label}: the winner is recorded`,
  );
  won.set(round.winner, (won.get(round.winner) ?? 0n) + round.payout);
  fees += round.fee;
}

// The roulette: the closest number with a stake won, its top stakes split
// half of the bets, and every bet gave its rent back.
{
  const label = roundLabel(spin);
  const round = await fetchRound(spinAddress);
  const board = (await fetchBoard(admin.rpc, spinAddress))!;
  check(round.status === RoundStatus.Settled, `${label}: settled`);
  const randomness = await computeRandomness({
    entropy: round.entropy,
    slotHash: round.slotHash,
    slot: round.drawSlot,
    round: spinAddress,
  });
  check(Buffer.from(randomness).equals(Buffer.from(round.randomness)), `${label}: the draw recomputes off-chain`);
  check(
    drawnNumber(randomness, round.maxNumber) === round.drawnNumber &&
      closestStaked(board.top, round.drawnNumber) === round.winningNumber,
    `${label}: the closest number with a stake won`,
  );
  const winners = round.winningNumber === 5 ? [alice, bob] : [carol];
  check(board.winners === winners.length && board.claimed === winners.length, `${label}: every top stake was paid`);
  // At a weekend the draw may hit the weekly pot.
  const carry = carriesBefore[GameKind.Roulette]!;
  const weekly = hitsWeekly(randomness, spin.period) ? weeklyFor(carry) / BigInt(winners.length) : 0n;
  const each = prizeFor(staked, GameKind.Roulette) / BigInt(winners.length);
  check(
    round.payout === each + weekly && board.weekly === weekly && round.fee === feeFor(staked, round.feeBps),
    `${label}: half of the bets to ${winners.length} winner(s), the fee to the house`,
  );
  const paid = BigInt(winners.length) * (each + weekly);
  check(
    (await fetchGame(GameKind.Roulette)).carry === carry + staked - paid - round.fee,
    `${label}: the rest is in the weekly pot`,
  );
  check(
    (await fetchBets(admin.rpc, { round: spinAddress }, PROGRAM_ADDRESS)).length === 0,
    `${label}: every bet was closed`,
  );
  for (const player of players) {
    const prize = winners.includes(player) ? round.payout : 0n;
    won.set(player.address, (won.get(player.address) ?? 0n) + prize + betRents.get(player.address)!);
  }
  fees += round.fee;
}

// 6. Guess the number: the batch check matches, and the next round is on sale.
const guess = await fetchRound(guessAddress);
const guessLabel = roundLabel({ kind: GameKind.Guess, period: guessPeriod });
if (forceHit) {
  check(guess.status === RoundStatus.Settled, `${guessLabel}: a guess found the number`);
  const randomness = await computeRandomness({
    entropy: guess.entropy,
    slotHash: guess.slotHash,
    slot: guess.drawSlot,
    round: guessAddress,
  });
  check(
    guessOutcome(randomness, guess.checked, guess.sealedCount, guess.maxNumber) === guess.winningIndex,
    `${guessLabel}: the check recomputes off-chain`,
  );
  const pot = 2n * guess.ticketPrice + carriesBefore[GameKind.Guess]!;
  check(guess.pot === pot && guess.payout === prizeFor(pot), `${guessLabel}: 80% of the pot to the winner`);
  check((await fetchGame(GameKind.Guess)).currentRound === guessPeriod + 1, `${guessLabel}: the next round is on sale`);
  won.set(guess.winner, (won.get(guess.winner) ?? 0n) + guess.payout);
  fees += guess.fee;
} else {
  check(
    guess.status === RoundStatus.Settled || guess.checked === guess.ticketCount,
    `${guessLabel}: every guess was checked`,
  );
}

for (const [i, player] of players.entries()) {
  const delta = (await balance(player.address)) - balancesBefore[i]!;
  check(
    delta === (won.get(player.address) ?? 0n),
    `player ${i + 1} received exactly their prizes and their bet's rent`,
  );
}
check((await balance(treasury)) - treasuryBefore === fees, 'the treasury received the fees');

// 7. Players get their ticket rent back.
const dailyAddress = await roundPda(daily.kind, daily.period);
const aliceTickets = (await fetchRoundTickets(admin.rpc, dailyAddress, PROGRAM_ADDRESS)).filter(
  (t) => t.data.owner === alice.address,
);
const aliceBefore = await balance(alice.address);
await clientFor(alice).sendTransaction(
  aliceTickets.map((t) =>
    getCloseTicketInstruction(
      { owner: alice, round: dailyAddress, ticket: t.address },
      { programAddress: PROGRAM_ADDRESS },
    ),
  ),
);
const refunded = aliceTickets.reduce((n, t) => n + t.lamports, 0n);
check((await balance(alice.address)) > aliceBefore + refunded - 100_000n, 'ticket rent comes back to its owner');

// 8. Baccarat, two against one: Alice opens a table for two hands and takes
// the Banker's seat, Bob and Carol fill the Player's, and the crank deals it
// once the pinned slot passes, paying the winning side and Alice's royalty.
const baccaratGame = await gamePda(BACCARAT);
if (!(await admin.solucky.accounts.game.fetchMaybe(baccaratGame)).exists) {
  await admin.solucky.instructions
    .setGame({ authority: operator, kind: BACCARAT, ticketPrice: SOL / 10n, feeBps: 1_000 })
    .sendTransaction();
}
const { ticketPrice: entry, feeBps: baccaratFee } = await fetchGame(BACCARAT);
const nonce = BigInt(Date.now());
const [table] = await findTablePda({ creator: alice.address, nonce }, { programAddress: PROGRAM_ADDRESS });
await clientFor(alice)
  .solucky.instructions.openTable({
    creator: alice,
    game: baccaratGame,
    table,
    nonce,
    entry,
    sides: Uint8Array.of(2, 1),
    rounds: 2,
    side: Side.Banker,
  })
  .sendTransaction();
const sit = (player: TransactionSigner, side: Side) =>
  clientFor(player)
    .solucky.instructions.joinTable({ player, table, side, entry, feeBps: baccaratFee })
    .sendTransaction();
await sit(bob, Side.Player);
await sit(carol, Side.Player);
check((await balance(table)) >= 3n * entry, 'baccarat: the table holds the three entries');

const seated = [alice, bob, carol].map((player) => player.address);
const atStart = await Promise.all(seated.map(balance));
for (let pass = 0; ; pass++) {
  await settleTables(admin);
  if ((await admin.solucky.accounts.table.fetch(table)).data.status === TableStatus.Dealt) break;
  if (pass > 40) throw new Error('E2E failed: the table was not dealt');
  await Bun.sleep(1_000);
}
const hand = (await admin.solucky.accounts.table.fetch(table)).data;
const [player, banker] = [handTotal(hand.playerCards), handTotal(hand.bankerCards)];
const outcome = player > banker ? Outcome.Player : player < banker ? Outcome.Banker : Outcome.Tie;
check(hand.outcome === outcome, `baccarat: Player ${player}, Banker ${banker}: ${Outcome[outcome]}`);
const { prize, royalty, fee: take } = tableSplit(3n * entry, baccaratFee);
const got = await Promise.all(seated.map(async (address, i) => (await balance(address)) - atStart[i]!));
const expected =
  outcome === Outcome.Tie
    ? [entry, entry, entry]
    : outcome === Outcome.Banker
      ? [prize + royalty, 0n, 0n]
      : [royalty, prize / 2n + (prize % 2n), prize / 2n];
check(
  got.every((amount, i) => amount === expected[i]),
  'baccarat: the deal paid the winning side its share and the creator a tenth, or every entry back on a tie',
);

// The first to join opens the second hand; Alice ends the table instead:
// Bob's entry goes back, the house's take to the treasury, the rent to her.
await sit(bob, Side.Banker);
const [treasuryAtDeal, aliceAtDeal, bobAtDeal, held] = await Promise.all([
  balance(treasury),
  balance(alice.address),
  balance(bob.address),
  balance(table),
]);
const open = (await admin.solucky.accounts.table.fetch(table)).data;
await clientFor(alice).sendTransaction([
  await cancelTableInstruction(table, open, alice, treasury, { programAddress: PROGRAM_ADDRESS }),
]);
const houseTake = outcome === Outcome.Tie ? 0n : take;
check(
  (await balance(treasury)) - treasuryAtDeal === houseTake &&
    (await balance(bob.address)) - bobAtDeal === entry &&
    (await balance(alice.address)) - aliceAtDeal > held - houseTake - entry - 100_000n,
  'baccarat: ending the table gives the entry back, the take to the treasury and the rent to its creator',
);

// 9. The weekly pot: the last round of a Sunday (UTC) always pays 90% of it
// to its winner, and keeps 10%.
const day = periodOf(GameKind.Daily, await clock());
// Day 0 was a Thursday, so Sundays are the days 3, 10, 17…
const sunday = day + ((3 - (day % 7) + 7) % 7 || 7);
const last = { kind: GameKind.Roulette, period: (sunday + 1) * 1_440 - 1 };
check(weekendMinutesLeft(last.period) === 1, `${roundLabel(last)} is the weekend's last round`);
await timeTravel(last.period * MINUTE_MS + 1_000);
await bet(alice, last.period, new Map([[42, minBet]]));
const potBefore = (await fetchGame(GameKind.Roulette)).carry;
const aliceAtBet = await balance(alice.address);
const lastAddress = await roundPda(last.kind, last.period);
const lastRent = (await fetchBets(admin.rpc, { round: lastAddress }, PROGRAM_ADDRESS))[0]!.lamports;
await timeTravel((last.period + 1) * MINUTE_MS + 2_000);
for (let pass = 0; ; pass++) {
  if ((await settleRounds(admin)) === 0) break;
  if (pass > 40) throw new Error('E2E failed: the last round of the weekend did not settle');
  await Bun.sleep(1_000);
}
const lastRound = await fetchRound(lastAddress);
const weekly = weeklyFor(potBefore);
check(
  lastRound.payout === prizeFor(minBet, GameKind.Roulette) + weekly &&
    (await balance(alice.address)) - aliceAtBet === lastRound.payout + lastRent,
  `${roundLabel(last)}: its winner took half of the bets and 90% of the weekly pot`,
);
check(
  (await fetchGame(GameKind.Roulette)).carry ===
    potBefore - weekly + minBet - prizeFor(minBet, GameKind.Roulette) - lastRound.fee,
  `${roundLabel(last)}: 10% of the weekly pot stays, with what the round leaves`,
);

log(`E2E passed: ${[spin, ...lotteries, last].map(roundLabel).join(', ')}, ${guessLabel} and a hand of baccarat.`);
