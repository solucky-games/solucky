import { expect, test } from '@playwright/test';
import { findUsernamePda, getUsernameDecoder } from '@solucky/client';

import { airdrop, createTestWallet, installTestWallet, rpc, spaced, watchForPageErrors, giveChips } from './support';

// Two players at the table. One watches; the other walks in and buys a
// number. The watcher sees the newcomer join over the live socket, then the
// ticket land, read from the chain.
test('a player at the table sees another join and buy, live', async ({ browser }) => {
  const player = createTestWallet();
  await airdrop(player.address, 2_000_000_000);
  await giveChips(player.address, 100_000n);
  const number = 100_000 + Math.floor(Math.random() * 20_000_000);

  const watcher = await (await browser.newContext()).newPage();
  const watcherErrors = watchForPageErrors(watcher);
  await watcher.goto('/daily');
  await expect(watcher.getByText('Live', { exact: true })).toBeVisible();

  const page = await (await browser.newContext()).newPage();
  const errors = watchForPageErrors(page);
  await installTestWallet(page, player);
  await page.goto('/daily');
  // The toast and the ticker can both show the line.
  await expect(watcher.getByText('A new player joined the table').first()).toBeVisible();

  await page.getByRole('banner').getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Test Wallet' }).click();
  await expect(page.getByRole('banner').getByText(player.address.slice(0, 4))).toBeVisible();
  await page.keyboard.type(String(number));
  await page.getByRole('button', { name: `Buy ${spaced(number)} for 100 chips` }).click();
  await expect(page.getByText(`Number ${spaced(number)} is yours. Good luck!`)).toBeVisible();

  // A string, not a RegExp: only string matching treats the app's no-break
  // digit spaces as spaces.
  await expect(watcher.getByText(`locked in ${spaced(number)}`).first()).toBeVisible();
  await expect(watcher.getByRole('list').getByText(spaced(number), { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
  expect(watcherErrors).toEqual([]);
});

// A player signs up with a name, then buys: someone at another game's table
// hears both, by name. After a reload the device is still signed in, and
// the site hears them arrive.
test('a player signs up and the whole site hears it, by name', async ({ browser }) => {
  const player = createTestWallet();
  await airdrop(player.address, 2_000_000_000);
  await giveChips(player.address, 100_000n);
  const name = `e2e_${Math.random().toString(36).slice(2, 10)}`;
  const number = 100_000 + Math.floor(Math.random() * 20_000_000);

  // At another game's table: the news reaches every page.
  const watcher = await (await browser.newContext()).newPage();
  const watcherErrors = watchForPageErrors(watcher);
  await watcher.goto('/hourly');
  await expect(watcher.getByText('Live', { exact: true })).toBeVisible();

  const page = await (await browser.newContext()).newPage();
  const errors = watchForPageErrors(page);
  await installTestWallet(page, player, { signMessage: true });
  await page.goto('/daily');
  await page.getByRole('banner').getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Test Wallet' }).click();

  const form = page.getByRole('dialog', { name: 'Take a seat' });
  await expect(form).toBeVisible();
  await form.getByLabel('Username').fill(name);
  await form.getByLabel('I am 18 or older').check();
  await form.getByRole('button', { name: 'Sign & join' }).click();
  await expect(form).toBeHidden();
  await expect(page.getByRole('banner').getByText(`@${name}`)).toBeVisible();
  await expect(watcher.getByText(`@${name} just joined S☉Lucky`).first()).toBeVisible();

  // The name is minted to the wallet on-chain.
  const [minted] = await findUsernamePda({ name });
  const account = await rpc<{ value: { data: [string, string] } | null }>('getAccountInfo', [
    minted,
    { encoding: 'base64', commitment: 'confirmed' },
  ]);
  expect(getUsernameDecoder().decode(Buffer.from(account.value!.data[0], 'base64')).owner).toBe(player.address);

  await page.keyboard.type(String(number));
  await page.getByRole('button', { name: `Buy ${spaced(number)} for 100 chips` }).click();
  await expect(page.getByText(`Number ${spaced(number)} is yours. Good luck!`)).toBeVisible();
  await expect(watcher.getByText(`@${name} locked in ${spaced(number)}`).first()).toBeVisible();

  await page.reload();
  await expect(watcher.getByText(`@${name} logged in`).first()).toBeVisible();

  // On another device, picking the wallet signs in as its name: no form.
  const device = await (await browser.newContext()).newPage();
  await installTestWallet(device, player, { signMessage: true });
  await device.goto('/');
  await device.getByRole('banner').getByRole('button', { name: 'Connect wallet' }).click();
  await device.getByRole('dialog').getByRole('button', { name: 'Test Wallet' }).click();
  await expect(device.getByRole('banner').getByText(`@${name}`)).toBeVisible();
  await expect.poll(() => device.evaluate(() => !!localStorage.getItem('solucky:session'))).toBe(true);
  await expect(device.getByRole('dialog')).toBeHidden();

  // The name is a page: the player, their address and their bet. The address leads there too.
  await page.goto(`/${player.address}`);
  await expect(page).toHaveURL(new RegExp(`/${name}$`));
  await expect(page.getByRole('heading', { level: 1 })).toContainText(`@${name}`);
  await expect(page.getByText(player.address, { exact: true })).toBeVisible();
  await expect(page.getByText(`#${spaced(number)}`)).toBeVisible();
  expect(errors).toEqual([]);
  expect(watcherErrors).toEqual([]);
});
