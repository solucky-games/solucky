import { expect, type Page, test } from '@playwright/test';

import { airdrop, createTestWallet, join, toasts, watchForPageErrors, giveChips } from './support';

const chat = (page: Page) => page.getByRole('dialog', { name: 'Chat' });
const status = (page: Page) => page.getByTestId('queens-status');

// Two players with names, each on another page of the site. One writes in the
// site's chat and the other reads it live, reports the line, mutes its writer
// (the line hides on that device) and unmutes them. Then the first challenges
// the second to Queens from their page: the second hears it where they are,
// follows the toast to the match and takes the seat it kept for them.
test('two players talk in the site chat, and one challenges the other to Queens', async ({ browser }) => {
  const [alice, bob] = [createTestWallet(), createTestWallet()];
  await Promise.all([alice, bob].map((wallet) => airdrop(wallet.address, 2_000_000_000)));
  await Promise.all([alice, bob].map((wallet) => giveChips(wallet.address, 100_000n)));
  const [a, b] = await Promise.all([1, 2].map(async () => (await browser.newContext()).newPage()));
  const errors = [a!, b!].map(watchForPageErrors);
  const aliceName = await join(a!, alice, '/daily');
  const bobName = await join(b!, bob, '/hourly');

  for (const page of [a!, b!]) await page.getByRole('banner').getByRole('button', { name: 'Chat' }).click();
  const line = `hello from ${aliceName}`;
  await chat(a!).getByPlaceholder('Say something…').fill(line);
  await chat(a!).getByPlaceholder('Say something…').press('Enter');
  await expect(chat(b!).getByText(line)).toBeVisible();

  const menu = async (item: string) => {
    await chat(b!)
      .getByRole('button', { name: `@${aliceName}` })
      .click();
    await b!.getByRole('menuitem', { name: item, exact: true }).click();
  };
  await menu('Report this line');
  await expect(toasts(b!).getByText('Report sent to the operator.')).toBeVisible();
  await menu('Mute');
  await expect(chat(b!).getByText(line)).toBeHidden();
  await expect(chat(b!).getByText('Muted', { exact: true })).toBeVisible();
  await menu('Unmute');
  await expect(chat(b!).getByText(line)).toBeVisible();
  // The open panel hides the rest of the page from screen readers, toasts included.
  for (const page of [a!, b!]) {
    await page.keyboard.press('Escape');
    await expect(chat(page)).toBeHidden();
  }

  // From Bob's page to a match that waits for him alone.
  await a!.goto(`/${bobName}`);
  await a!.getByRole('link', { name: 'Challenge to Queens' }).click();
  await expect(a!.getByText(`Challenge @${bobName}`)).toBeVisible();
  await a!.getByTestId('queens-mode').first().click();
  await expect(a!).toHaveURL(/\/queens\/[1-9A-HJ-NP-Za-km-z]{32,44}$/);
  await expect(status(a!)).toHaveText('Waiting for a player…');

  // Bob, at the hourly lottery, hears it and takes the seat.
  await expect(toasts(b!).getByText(`@${aliceName} challenges you to Queens`)).toBeVisible();
  await toasts(b!).getByRole('link', { name: 'See the match' }).click();
  await expect(b!).toHaveURL(a!.url());
  await b!.getByRole('button', { name: /^Join for 100 chips/ }).click();
  for (const page of [a!, b!]) await expect(status(page)).toHaveText(/The clock starts in|Your move|Their move/);
  expect(errors.flat()).toEqual([]);
});
