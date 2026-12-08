import { expect, type Page, test } from '@playwright/test';

import {
  airdrop,
  clusterNow,
  createTestWallet,
  installTestWallet,
  jumpToNextDay,
  spaced,
  type TestWallet,
  watchForPageErrors,
  giveChips,
} from './support';

async function connect(page: Page, wallet: TestWallet) {
  await page.getByRole('banner').getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Test Wallet' }).click();
  await expect(page.getByRole('banner').getByText(wallet.address.slice(0, 4))).toBeVisible();
}

// One player goes through a whole day of the daily lottery: buy a ticket,
// settle the round after midnight, and check the draw in the browser.
test.describe.serial('a day of S☉Lucky', () => {
  let wallet: TestWallet;
  let day: number;
  const number = 100_000 + Math.floor(Math.random() * 20_000_000);

  test.beforeAll(async () => {
    wallet = createTestWallet();
    await airdrop(wallet.address, 5_000_000_000);
    await giveChips(wallet.address, 100_000n);
    // A fresh day, so this player's ticket is the only one in the round.
    day = await jumpToNextDay();
  });

  test('the info page shows the live pot', async ({ page }) => {
    const errors = watchForPageErrors(page);
    await page.goto('/info/daily');
    await expect(page.getByRole('heading', { name: /Pick a number/ })).toBeVisible();
    await expect(page.getByText(/Today's pot/i)).toBeVisible();
    await expect(page.getByText('Localnet').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  // Bought through a wallet that signs and sends itself and adds a priority
  // fee, like Phantom; settling below uses a sign-only wallet.
  test('a player connects a wallet and buys a number', async ({ page }) => {
    const errors = watchForPageErrors(page);
    await installTestWallet(page, wallet, { signAndSend: true });
    await page.goto('/daily');
    await connect(page, wallet);

    await page.keyboard.type(String(number));
    const buy = page.getByRole('button', { name: `Buy ${spaced(number)} for 100 chips` });
    await expect(buy).toBeEnabled();
    await buy.click();

    await expect(page.getByText(`Number ${spaced(number)} is yours. Good luck!`)).toBeVisible();
    await expect(page.getByRole('button', { name: `${spaced(number)} is taken` })).toBeDisabled();
    await expect(page.getByRole('list').getByText(spaced(number), { exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('after midnight the player settles the round and wins', async ({ page }) => {
    const errors = watchForPageErrors(page);
    await jumpToNextDay(2_000);
    await installTestWallet(page, wallet);
    await page.goto('/daily');
    await connect(page, wallet);
    const label = new Date(day * 86_400_000).toISOString().slice(0, 10);
    await page.getByRole('button', { name: `Settle ${label}` }).click();

    const winner = page.getByRole('link', { name: new RegExp(`${label.slice(2)}.*${spaced(number)}`) });
    await expect(winner).toBeVisible({ timeout: 60_000 });
    expect(errors).toEqual([]);
  });

  test('the round page recomputes the draw', async ({ page }) => {
    const errors = watchForPageErrors(page);
    const label = new Date(day * 86_400_000).toISOString().slice(0, 10);
    await page.goto(`/rounds/daily/${label}`);

    await expect(page.getByRole('heading', { name: label })).toBeVisible();
    await expect(page.getByText(spaced(number)).first()).toBeVisible();
    await page.getByRole('button', { name: 'Recompute in my browser' }).click();
    await expect(page.getByText('The draw checks out.')).toBeVisible();
    expect(errors).toEqual([]);
  });
});

// Guess the number: a guess is bought, then checked on demand (the crank does
// it on its own; there is none here). With 21 million numbers, it misses.
test('a player buys a guess and checks it', async ({ page }) => {
  const errors = watchForPageErrors(page);
  const wallet = createTestWallet();
  await airdrop(wallet.address, 2_000_000_000);
  await giveChips(wallet.address, 100_000n);
  const guess = 100_000 + Math.floor(Math.random() * 20_000_000);
  await installTestWallet(page, wallet);
  await page.goto('/guess');
  await connect(page, wallet);

  await page.keyboard.type(String(guess));
  await page.getByRole('button', { name: `Buy ${spaced(guess)} for 100 chips` }).click();
  await expect(page.getByText(`Guess ${spaced(guess)} is in.`)).toBeVisible();

  await page.getByRole('button', { name: 'Check now' }).click();
  await expect(page.getByText(`Not the number: ${spaced(guess)}`, { exact: true })).toBeVisible({ timeout: 60_000 });
  expect(errors).toEqual([]);
});

// The home is the roulette's casino table, against the house. One player
// stacks a chip on a number and places it from their chips: the number then
// shows what it wins them, 98 times the stake; another player at the table
// hears of the bet, live. The felt under the 3D table is the keyboard's: it
// shows once focused. Early in a minute by the cluster's clock, so bets stay
// open throughout, without moving the other tests' day.
test('the home is the roulette: a bet one wallet places against the house reaches every table', async ({ browser }) => {
  const player = createTestWallet();
  await airdrop(player.address, 2_000_000_000);
  await giveChips(player.address, 100_000n);
  const felt = (page: Page) => page.getByRole('group', { name: 'Roulette table, numbers 0 to 99' });

  const watcher = await (await browser.newContext()).newPage();
  const watcherErrors = watchForPageErrors(watcher);
  await watcher.goto('/');
  await expect(felt(watcher)).toBeAttached();

  const page = await (await browser.newContext()).newPage();
  const errors = watchForPageErrors(page);
  await installTestWallet(page, player);
  await page.goto('/');
  await connect(page, player);

  const left = 60_000 - ((await clusterNow()) % 60_000);
  if (left < 25_000) await page.waitForTimeout(left + 1_500);
  const number = 10 + Math.floor(Math.random() * 80);
  // The page's clock can trail the cluster's by a second: a press while the felt still reads closed is lost.
  const cell = felt(page).getByRole('button', { name: `${number}, pays ×98`, exact: true });
  await expect(cell).toBeEnabled();
  await cell.press('Enter');
  await expect(
    felt(page).getByRole('button', { name: `${number}, pays ×98, 10 chips to place`, exact: true }),
  ).toBeAttached();
  await page.getByRole('button', { name: 'Place 10 chips' }).click();

  await expect(
    felt(page).getByRole('button', { name: `${number}, pays ×98, wins you 980 chips`, exact: true }),
  ).toBeAttached();
  // The whole site hears of it, read from the bet's transaction.
  await expect(watcher.getByText(`locked in ${number}`).first()).toBeVisible();
  expect(errors).toEqual([]);
  expect(watcherErrors).toEqual([]);
});

// The hourly lottery sells the hour's round as the daily sells the day's.
test('a player buys a number in the hourly lottery', async ({ page }) => {
  const wallet = createTestWallet();
  await airdrop(wallet.address, 2_000_000_000);
  await giveChips(wallet.address, 100_000n);
  const errors = watchForPageErrors(page);
  await installTestWallet(page, wallet);
  await page.goto('/hourly');
  await connect(page, wallet);

  // Not in the hour's last seconds: the ticket would be for a round no longer on sale.
  const left = 3_600_000 - ((await clusterNow()) % 3_600_000);
  if (left < 30_000) await page.waitForTimeout(left + 1_500);
  const number = 100_000 + Math.floor(Math.random() * 20_000_000);
  await page.keyboard.type(String(number));
  await page.getByRole('button', { name: `Buy ${spaced(number)} for 100 chips` }).click();
  await expect(page.getByText(`Number ${spaced(number)} is yours. Good luck!`)).toBeVisible();
  await expect(page.getByRole('list').getByText(spaced(number), { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

// The dock lists the games: the roulette, the table games, and the Lottery,
// which groups the number games under a row of subtabs over their pages.
test('the dock groups the lotteries under subtabs', async ({ page }) => {
  const errors = watchForPageErrors(page);
  await page.goto('/daily');
  const games = page.getByRole('navigation', { name: 'Games', exact: true });
  await expect(games.getByRole('link')).toHaveText([/Roulette/, /Poker/, /Blackjack/, /Baccarat/, /Queens/, /Lottery/]);
  await expect(games.getByRole('link', { name: /Lottery/ })).toHaveAttribute('aria-current', 'page');

  const lottery = page.getByRole('navigation', { name: 'Lottery', exact: true });
  await expect(lottery.getByRole('link')).toHaveText([/Daily/, /Hourly/, /Guess/]);
  await lottery.getByRole('link', { name: /Hourly/ }).click();
  await expect(page).toHaveURL(/\/hourly$/);
  await expect(games.getByRole('link', { name: /Lottery/ })).toHaveAttribute('aria-current', 'page');

  // Another game has its own page and no subtabs.
  await games.getByRole('link', { name: /Poker/ }).click();
  await expect(page.getByRole('heading', { name: 'Poker' })).toBeVisible();
  await expect(page.getByRole('main').getByRole('heading', { name: 'Tables' })).toBeVisible();
  await expect(lottery).toBeHidden();
  expect(errors).toEqual([]);
});
