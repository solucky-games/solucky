import { expect, type Page, test } from '@playwright/test';
import { readSolPrice, sellLamports, SOL_USD_PRICE } from '@solucky/client';

import {
  airdrop,
  chipsOf,
  clusterNow,
  createTestWallet,
  installTestWallet,
  rpc,
  toasts,
  watchForPageErrors,
} from './support';

const balance = async (address: string) =>
  (await rpc<{ value: number }>('getBalance', [address, { commitment: 'confirmed' }])).value;

// The cashier from a wallet's first chest to a sale: the chest's discount
// comes as bonus, the purchase lets the browser play without the wallet, the
// roulette spends the bonus first, and chips sell back for SOL less 10%.
test('a player buys a chest, plays from it with no wallet prompt and sells chips back', async ({ page }) => {
  const errors = watchForPageErrors(page);
  const wallet = createTestWallet();
  await airdrop(wallet.address, 5_000_000_000);
  await installTestWallet(page, wallet);
  await page.goto('/');
  await page.getByRole('banner').getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Test Wallet' }).click();

  // No chips yet: the header offers some, and opens the cashier.
  await page.getByRole('banner').getByRole('button', { name: 'Get chips' }).click();
  const cashier = page.getByTestId('cashier');
  await expect(cashier).toBeVisible();
  await expect(cashier.getByText('This browser plays your chips without a wallet prompt')).toHaveCount(0);

  // The 10 000 chest: 8 000 chips and 2 000 bonus, the rare 10 000 000 one not on sale.
  await expect(page.getByTestId('chest-6')).toHaveCount(0);
  await page.getByTestId('chest-3').getByRole('button', { name: 'Buy a chest of 10 000 chips' }).click();
  await expect(toasts(page).getByText('Bought 10 000 chips.')).toBeVisible();
  await expect.poll(() => chipsOf(wallet.address)).toEqual({ chips: 8_000n, bonus: 2_000n });
  await expect(cashier.getByRole('definition').filter({ hasText: /^8\s000$/ })).toBeVisible();
  await expect(cashier.getByText(/This browser plays your chips without a wallet prompt until/)).toBeVisible();

  // Selling 100 chips pays $0.90 in SOL at the high end of the price, less the network fee.
  const { value: feed } = await rpc<{ value: { data: [string, string] } }>('getAccountInfo', [
    SOL_USD_PRICE,
    { encoding: 'base64' },
  ]);
  const price = readSolPrice(Buffer.from(feed.data[0], 'base64'))!;
  const before = await balance(wallet.address);
  const sell = page.getByTestId('cashier-sell');
  await sell.getByRole('spinbutton').fill('100');
  await sell.getByRole('spinbutton').press('Tab');
  await sell.getByRole('button', { name: 'Sell 100 chips' }).click();
  await expect(toasts(page).getByText('Sold 100 chips: the SOL is in your wallet.')).toBeVisible();
  await expect.poll(() => chipsOf(wallet.address)).toEqual({ chips: 7_900n, bonus: 2_000n });
  const paid = (await balance(wallet.address)) - before;
  expect(BigInt(paid)).toBe(sellLamports(100n, price) - 5_000n);
  await page.keyboard.press('Escape');
  await expect(cashier).toBeHidden();
  await expect(page.getByRole('banner').getByRole('button', { name: /^Your chips: 9 900/ })).toBeVisible();

  // A bet on the roulette: the browser's key signs it, and it spends bonus first.
  const felt = (p: Page) => p.getByRole('group', { name: 'Roulette table, numbers 0 to 99' });
  const left = 60_000 - ((await clusterNow()) % 60_000);
  if (left < 25_000) await page.waitForTimeout(left + 1_500);
  const number = 10 + Math.floor(Math.random() * 80);
  // The page's clock can trail the cluster's by a second: a press while the felt still reads closed is lost.
  const cell = felt(page).getByRole('button', { name: `${number}, pays ×98`, exact: true });
  await expect(cell).toBeEnabled();
  await cell.press('Enter');
  await page.getByRole('button', { name: 'Place 10 chips' }).click();
  await expect(toasts(page).getByText('Paid from your chips: no wallet prompt.')).toBeVisible();
  await expect(
    felt(page).getByRole('button', { name: `${number}, pays ×98, wins you 980 chips`, exact: true }),
  ).toBeAttached();
  await expect.poll(() => chipsOf(wallet.address)).toEqual({ chips: 7_900n, bonus: 1_990n });
  expect(errors).toEqual([]);
});
