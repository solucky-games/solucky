import { expect, type Page, test } from '@playwright/test';

import { airdrop, createTestWallet, installTestWallet, type TestWallet, watchForPageErrors } from './support';

async function seat(page: Page, wallet: TestWallet) {
  await installTestWallet(page, wallet);
  await page.goto('/baccarat');
  await page.getByRole('banner').getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Test Wallet' }).click();
  await expect(page.getByRole('banner').getByText(wallet.address.slice(0, 4))).toBeVisible();
}

const OUTCOME = /^(Player wins|Banker wins|Tie)$/;

// Two players at one baccarat table: Alice opens it on the Banker, Bob sees
// it in the lobby and takes the Player, then deals once the slot passes.
// Both pages turn the same cards and say how it went.
test('baccarat: one player opens a table, another joins and deals', async ({ browser }) => {
  const [alice, bob] = [createTestWallet(), createTestWallet()];
  await Promise.all([airdrop(alice.address, 2_000_000_000), airdrop(bob.address, 2_000_000_000)]);
  const opener = await (await browser.newContext()).newPage();
  const joiner = await (await browser.newContext()).newPage();
  const errors = [watchForPageErrors(opener), watchForPageErrors(joiner)];
  await seat(opener, alice);
  await seat(joiner, bob);

  await opener.getByRole('button', { name: 'Banker', exact: true }).click();
  await opener.getByRole('button', { name: /^Open for ◎/ }).click();
  await expect(opener.getByText('Your table, waiting for a player')).toBeVisible();

  const offer = joiner.getByRole('listitem').filter({ hasText: `Play Player against ${alice.address.slice(0, 4)}` });
  await offer.getByRole('button', { name: 'Join' }).click();
  await joiner.getByRole('button', { name: 'Deal the cards' }).click();

  const outcome = await joiner.getByText(OUTCOME).textContent();
  await expect(opener.getByText(OUTCOME)).toHaveText(outcome!);
  await expect(joiner.getByText(/^(You won|You lost|A tie)/)).toBeVisible();
  await expect(opener.getByText(/^(You won|You lost|A tie)/)).toBeVisible();
  expect(errors.flat()).toEqual([]);
});

// Nobody came: the opener takes the table back, stake and all.
test('baccarat: an open table can be cancelled', async ({ browser }) => {
  const alice = createTestWallet();
  await airdrop(alice.address, 2_000_000_000);
  const page = await (await browser.newContext()).newPage();
  const errors = watchForPageErrors(page);
  await seat(page, alice);
  await page.getByRole('button', { name: /^Open for ◎/ }).click();
  const waiting = page.getByRole('listitem').filter({ hasText: 'Your table, waiting for a player' });
  await waiting.getByRole('button', { name: 'Cancel' }).click();
  await expect(waiting).toBeHidden();
  expect(errors).toEqual([]);
});
