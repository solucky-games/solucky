/**
 * End-to-end check on a local Surfpool network (https://surfpool.run), whose
 * clock can be moved forward. It never runs against a remote cluster.
 *
 *   surfpool start --offline --no-deploy
 *   SOLANA_RPC_URL=http://127.0.0.1:8899 bun run e2e
 *
 * Loads the program from `target/deploy` if needed. Three fresh players buy
 * chests of chips, bet at the roulette, buy tickets in the daily and hourly
 * lotteries and guesses in Guess the number, the clock jumps past midnight
 * UTC, the crank settles everything, and the script checks the draws, the
 * payouts (80% of a lottery pot; half a roulette round's bets, split by its
 * top stakes) in each pot's mix of chips and bonus, the fees, the carries and
 * the rent back to the cashier. Then the three play a hand of baccarat, which
 * the crank deals, the last round of a Sunday pays the roulette's weekly pot,
 * and a player sells chips back. CI runs it on every push.
 */
import { type Address, fetchEncodedAccount, generateKeyPairSigner, type TransactionSigner } from '@solana/kit';
import { fetchSysvarClock } from '@solana/sysvars';
import {
  BACCARAT,
  carryFor,
  carryInFor,
  chestLamports,
  CHESTS,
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
  findCashierPda,
  findPursePda,
  findRoundPda,
  findTablePda,
  findTicketPda,
  GameKind,
  getBuyTicketsWithTicketsInstruction,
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
  readSolPrice,
  roundNumbers,
  RoundStatus,
  sellLamports,
  SOL_USD_PRICE,
  stakeEntries,
  weekendMinutesLeft,
  weeklyFor,
} from '@solucky/client';

import { clientFor, gamePda, GAMES, log, PROGRAM_ADDRESS, roundLabel } from './lib';
import { closeTickets, settleRounds, settleTables } from './settle';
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
const pursePda = (owner: Address) =>
  findPursePda({ owner }, { programAddress: PROGRAM_ADDRESS }).then(([address]) => address);
/** A player's chips and bonus chips. */
const purseOf = async (owner: Address) => (await admin.solucky.accounts.purse.fetch(await pursePda(owner))).data;
const [cashier] = await findCashierPda({ programAddress: PROGRAM_ADDRESS });
/** The chips the pot's bonus share of `amount` is, rounded up like the program. */
const bonusPart = (amount: bigint, total: bigint, bonus: bigint) => {
  const part = total === 0n ? 0n : (amount * bonus + total - 1n) / total;
  return part < bonus ? part : bonus;
};

// 1. The program, its config, the cashier and the games are in place.
const config = await prepareLocalnet(operator);
const { maxNumber } = config.data;
const games = await Promise.all(GAMES.map(fetchGame));
check(
  games.every((g) => g.ticketPrice > 0n),
  'program, config and the four games are set up',
);

// 2. Three players buy chips: Alice and Bob the 10,000 chest (8,000 chips and
// 2,000 bonus), Carol the 1,000 one (900 and 100), so her stakes mix bonus and
// chips. Bonus pays first in the lotteries and the roulette.
const players: TransactionSigner[] = await Promise.all([1, 2, 3].map(() => generateKeyPairSigner()));
const [alice, bob, carol] = players as [TransactionSigner, TransactionSigner, TransactionSigner];
await Promise.all(players.map((p) => fund(admin, p.address, 5n * SOL)));
const { value: priceAccount } = await admin.rpc.getAccountInfo(SOL_USD_PRICE, { encoding: 'base64' }).send();
const price = readSolPrice(Buffer.from(priceAccount!.data[0], 'base64'))!;
for (const [player, chest] of [
  [alice, CHESTS[3]!],
  [bob, CHESTS[3]!],
  [carol, CHESTS[2]!],
] as const) {
  const paying = await balance(player.address);
  const cost = chestLamports(chest, price);
  await clientFor(player)
    .solucky.instructions.buyChips({ owner: player, chest: chest.id, maxLamports: cost })
    .sendTransaction();
  const purse = await purseOf(player.address);
  check(
    purse.chips === chest.cash && purse.bonus === chest.bonus && paying - (await balance(player.address)) >= cost,
    `a player bought ${chest.chips} chips, ${chest.bonus} of them bonus, for ◎${Number(cost) / 1e9}`,
  );
}
const pursesAtStart = await Promise.all(players.map((p) => purseOf(p.address)));

// The players buy tickets in the lotteries on sale from the top of a minute,
// so the roulette's round stays on sale while they do.
const clock = async () => Number((await fetchSysvarClock(admin.rpc)).unixTimestamp) * 1000;
await timeTravel((periodOf(GameKind.Roulette, await clock()) + 1) * MINUTE_MS + 1_000);
const now = await clock();

async function buy(
  player: TransactionSigner,
  kind: number,
  period: number,
  number: number,
  country: string | null = 'ES',
) {
  return clientFor(player).sendTransaction([
    await getBuyTicketsWithTicketsInstruction(
      {
        buyer: player,
        kind,
        period,
        numbers: [number],
        country: countryToBytes(country),
        maxPrice: games[kind]!.ticketPrice,
      },
      { programAddress: PROGRAM_ADDRESS },
    ),
  ]);
}

/** Stakes chips by number at the roulette, in its round on sale. */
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
// 5, Bob in two bets; Carol is below them there, with a chip on each red
// number, the 50 odd ones. So an odd number always wins: 5 for Alice and Bob
// to split, any other for Carol.
const minBet = games[GameKind.Roulette]!.ticketPrice;
const spin = { kind: GameKind.Roulette, period: periodOf(GameKind.Roulette, now) };
const spinAddress = await roundPda(spin.kind, spin.period);
const red = new Map(Array.from({ length: 50 }, (_, i) => [2 * i + 1, 1n] as const));
await bet(alice, spin.period, new Map([[5, 2n * minBet]]));
await bet(bob, spin.period, new Map([[5, minBet]]));
await bet(carol, spin.period, red);
await bet(bob, spin.period, new Map([[5, minBet]]));
const staked = 4n * minBet + 50n;
const boardBefore = (await fetchBoard(admin.rpc, spinAddress))!;
check(
  boardBefore.top[5] === 2n * minBet && boardBefore.ties[5] === 2 && boardBefore.top[7] === 1n,
  `${roundLabel(spin)}: the board keeps the top stake on each number, and who shares it`,
);
check((await fetchRound(spinAddress)).pot === staked, `${roundLabel(spin)}: the pot holds every stake`);
const bets = await fetchBets(admin.rpc, { round: spinAddress }, PROGRAM_ADDRESS);
check(bets.length === 3, `${roundLabel(spin)}: each player has one bet`);
const betRents = bets.reduce((sum, b) => sum + b.lamports, 0n);

const base = Math.floor(Math.random() * (maxNumber - 2_000));
const lotteries = [
  { kind: GameKind.Daily as LotteryKind, numbers: [7, 77, 42, 1_000].map((n) => base + n) },
  { kind: GameKind.Hourly as LotteryKind, numbers: [3, 1_500].map((n) => base + n) },
].map(({ kind, numbers }) => ({ kind, period: periodOf(kind, now), numbers }));

/** Each of our rounds' bonus before the players bought in it: what the pot's mix is checked against. */
const bonusBefore = new Map<Address, bigint>([[spinAddress, 0n]]);
for (const lottery of lotteries) {
  const address = await roundPda(lottery.kind, lottery.period);
  const before = await admin.solucky.accounts.round.fetchMaybe(address);
  const soldBefore = before.exists ? before.data.ticketCount : 0;
  bonusBefore.set(address, before.exists ? before.data.bonus : 0n);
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
check(duplicate?.startsWith('Every number was already taken'), 'a number can only be sold once per round');

// 3. Guess the number. In a fresh round with numbers 0 and 1 only, two
// guesses cover every number, so the check must find it. Only the authority
// can narrow the numbers, and only a round that is not open yet takes it.
const guessPeriod = games[GameKind.Guess]!.currentRound;
const guessAddress = await roundPda(GameKind.Guess, guessPeriod);
const guessBefore = await admin.solucky.accounts.round.fetchMaybe(guessAddress);
bonusBefore.set(guessAddress, guessBefore.exists ? guessBefore.data.bonus : 0n);
const forceHit = config.data.authority === operator.address && !guessBefore.exists;
if (forceHit) {
  await setMaxNumber(1);
  await buy(alice, GameKind.Guess, guessPeriod, 0);
  await buy(carol, GameKind.Guess, guessPeriod, 1);
  await setMaxNumber(maxNumber);
} else {
  log(`guess ${guessPeriod}: checking one guess without forcing a hit`);
  await buy(alice, GameKind.Guess, guessPeriod, base + 5);
}

// What the players spent of their bonus is what our rounds took in bonus.
const pursesAfterBuying = await Promise.all(players.map((p) => purseOf(p.address)));
const bonusSpent = pursesAtStart.reduce((sum, purse, i) => sum + purse.bonus - pursesAfterBuying[i]!.bonus, 0n);
let bonusTaken = 0n;
for (const [address, before] of bonusBefore) bonusTaken += (await fetchRound(address)).bonus - before;
check(
  bonusSpent > 0n && bonusTaken === bonusSpent,
  `the rounds took the ${bonusSpent} bonus chips the players spent first`,
);

// 4. Jump just past midnight UTC and settle everything with the crank.
await timeTravel((periodOf(GameKind.Daily, now) + 1) * DAY_MS + 2_000);
const carriesBefore = (await Promise.all(GAMES.map(fetchGame))).map((g) => g.carry);
const pursesBefore = await Promise.all(players.map((p) => purseOf(p.address)));
const ticketRents = (
  await Promise.all(
    [...lotteries, { kind: GameKind.Guess, period: guessPeriod }].map(async (lottery) =>
      fetchRoundTickets(admin.rpc, await roundPda(lottery.kind, lottery.period), PROGRAM_ADDRESS),
    ),
  )
)
  .flat()
  .reduce((sum, t) => sum + t.lamports, 0n);
const cashierBefore = await balance(cashier);

for (let pass = 0; ; pass++) {
  if ((await settleRounds(admin)) === 0) break;
  if (pass > 40) throw new Error('E2E failed: the rounds did not settle');
  await Bun.sleep(1_000);
}

/** What each player won, in chips and in bonus chips. */
const won = new Map<Address, { chips: bigint; bonus: bigint }>();
const credit = (owner: Address, payout: bigint, payoutBonus: bigint) => {
  const sum = won.get(owner) ?? { chips: 0n, bonus: 0n };
  won.set(owner, { chips: sum.chips + payout - payoutBonus, bonus: sum.bonus + payoutBonus });
};
/** Checks a drawn round paid each winner in its pot's own mix of chips and bonus. */
const checkMix = (label: string, round: Awaited<ReturnType<typeof fetchRound>>) =>
  check(
    round.payoutBonus === bonusPart(round.payout, round.pot, round.bonus),
    `${label}: the prize is paid in the pot's mix, ${round.payoutBonus} of ${round.payout} in bonus`,
  );

// 5. The closest number won 80% of each lottery pot, and anyone can redo the draw.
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
  checkMix(label, round);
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
  credit(round.winner, round.payout, round.payoutBonus);
}

// The roulette: the closest number with a stake won, its top stakes split
// half of the bets, and every bet gave its rent back to the cashier.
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
  checkMix(label, round);
  for (const winner of winners) credit(winner.address, round.payout, round.payoutBonus);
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
  checkMix(guessLabel, guess);
  credit(guess.winner, guess.payout, guess.payoutBonus);
} else {
  check(
    guess.status === RoundStatus.Settled || guess.checked === guess.ticketCount,
    `${guessLabel}: every guess was checked`,
  );
}

for (const [i, player] of players.entries()) {
  const purse = await purseOf(player.address);
  const prizes = won.get(player.address) ?? { chips: 0n, bonus: 0n };
  check(
    purse.chips - pursesBefore[i]!.chips === prizes.chips && purse.bonus - pursesBefore[i]!.bonus === prizes.bonus,
    `player ${i + 1} received exactly their prizes: ${prizes.chips} chips and ${prizes.bonus} bonus`,
  );
}

// 7. The crank closes the settled rounds' tickets: their rent, like the
// bets', goes back to the cashier, which paid it.
await closeTickets(admin);
const dailyAddress = await roundPda(daily.kind, daily.period);
check(
  (await fetchRoundTickets(admin.rpc, dailyAddress, PROGRAM_ADDRESS)).length === 0,
  `${roundLabel(daily)}: every ticket was closed`,
);
check(
  (await balance(cashier)) - cashierBefore >= ticketRents + betRents,
  'the tickets’ and the bets’ rent went back to the cashier',
);

// 8. Baccarat, two against one, with chips only (never bonus): Alice opens a
// table for two hands and takes the Banker's seat, Bob and Carol fill the
// Player's, and the crank deals it once the pinned slot passes, paying the
// winning side and Alice's royalty into their purses.
const baccaratGame = await gamePda(BACCARAT);
if (!(await admin.solucky.accounts.game.fetchMaybe(baccaratGame)).exists) {
  await admin.solucky.instructions
    .setGame({ authority: operator, kind: BACCARAT, ticketPrice: 100n, feeBps: 1_000 })
    .sendTransaction();
}
const { ticketPrice: entry, feeBps: baccaratFee } = await fetchGame(BACCARAT);
const nonce = BigInt(Date.now());
const [table] = await findTablePda({ creator: alice.address, nonce }, { programAddress: PROGRAM_ADDRESS });
const seated = [alice, bob, carol].map((player) => player.address);
const beforeTable = await Promise.all(seated.map(purseOf));
await clientFor(alice)
  .solucky.instructions.openTable({
    signer: alice,
    purse: await pursePda(alice.address),
    game: baccaratGame,
    table,
    nonce,
    entry,
    sides: Uint8Array.of(2, 1),
    rounds: 2,
    side: Side.Banker,
  })
  .sendTransaction();
const sit = async (player: TransactionSigner, side: Side) =>
  clientFor(player)
    .solucky.instructions.joinTable({
      signer: player,
      purse: await pursePda(player.address),
      table,
      side,
      entry,
      feeBps: baccaratFee,
    })
    .sendTransaction();
await sit(bob, Side.Player);
await sit(carol, Side.Player);
const atStart = await Promise.all(seated.map(purseOf));
check(
  atStart.every((purse, i) => purse.chips === beforeTable[i]!.chips - entry && purse.bonus === beforeTable[i]!.bonus),
  'baccarat: each seat paid the entry in chips, never in bonus',
);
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
const { prize, royalty } = tableSplit(3n * entry, baccaratFee);
const got = await Promise.all(seated.map(async (address, i) => (await purseOf(address)).chips - atStart[i]!.chips));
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
// Bob's entry goes back to his purse, the table's rent to the cashier.
await sit(bob, Side.Banker);
const [bobAtDeal, cashierAtDeal, held] = await Promise.all([purseOf(bob.address), balance(cashier), balance(table)]);
const open = (await admin.solucky.accounts.table.fetch(table)).data;
await clientFor(alice).sendTransaction([
  await cancelTableInstruction(table, open, alice, { programAddress: PROGRAM_ADDRESS }),
]);
check(
  (await purseOf(bob.address)).chips - bobAtDeal.chips === entry && (await balance(cashier)) - cashierAtDeal === held,
  'baccarat: ending the table gives the entry back and the rent to the cashier',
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
const aliceAtBet = await purseOf(alice.address);
const lastAddress = await roundPda(last.kind, last.period);
await timeTravel((last.period + 1) * MINUTE_MS + 2_000);
for (let pass = 0; ; pass++) {
  if ((await settleRounds(admin)) === 0) break;
  if (pass > 40) throw new Error('E2E failed: the last round of the weekend did not settle');
  await Bun.sleep(1_000);
}
const lastRound = await fetchRound(lastAddress);
const weekly = weeklyFor(potBefore);
const aliceAfter = await purseOf(alice.address);
check(
  lastRound.payout === prizeFor(minBet, GameKind.Roulette) + weekly &&
    aliceAfter.chips + aliceAfter.bonus - aliceAtBet.chips - aliceAtBet.bonus === lastRound.payout,
  `${roundLabel(last)}: its winner took half of the bets and 90% of the weekly pot`,
);
checkMix(roundLabel(last), lastRound);
check(
  (await fetchGame(GameKind.Roulette)).carry ===
    potBefore - weekly + minBet - prizeFor(minBet, GameKind.Roulette) - lastRound.fee,
  `${roundLabel(last)}: 10% of the weekly pot stays, with what the round leaves`,
);

// 10. Carol sells 100 chips back: 90% of their worth at the ask, never bonus.
{
  const before = await purseOf(carol.address);
  const solBefore = await balance(carol.address);
  const pays = sellLamports(100n, price);
  await clientFor(carol)
    .solucky.instructions.sellChips({ owner: carol, chips: 100n, minLamports: pays })
    .sendTransaction();
  const after = await purseOf(carol.address);
  check(
    after.chips === before.chips - 100n &&
      after.bonus === before.bonus &&
      (await balance(carol.address)) - solBefore >= pays - 10_000n,
    `the cashier bought 100 chips back for ◎${Number(pays) / 1e9}, 90% of their worth`,
  );
  const sellingBonus = await clientFor(carol)
    .solucky.instructions.sellChips({ owner: carol, chips: after.chips + 1n, minLamports: 0n })
    .sendTransaction()
    .then(
      () => null,
      (error: unknown) => describeError(error),
    );
  check(sellingBonus !== null, 'bonus chips are never sold');
}

log(
  `E2E passed: ${[spin, ...lotteries, last].map(roundLabel).join(', ')}, ${guessLabel}, a hand of baccarat and a sale.`,
);
