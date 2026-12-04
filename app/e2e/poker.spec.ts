import { expect, type Page, test } from '@playwright/test';
import { findDealerPda, getDealerEncoder, SOLUCKY_PROGRAM_ADDRESS } from '@solucky/client';

import {
  airdrop,
  createTestWallet,
  installTestWallet,
  rpc,
  TEST_DEALER,
  toasts,
  type TestWallet,
  watchForPageErrors,
} from './support';

/** Makes the test server's key the program's dealer on the local chain, with SOL for its fees. */
async function installTestDealer() {
  const [dealer, bump] = await findDealerPda();
  const data = Buffer.from(getDealerEncoder().encode({ key: TEST_DEALER.address as never, bump })).toString('hex');
  await rpc('surfnet_setAccount', [dealer, { data, owner: SOLUCKY_PROGRAM_ADDRESS, lamports: 10_000_000 }]);
  await airdrop(TEST_DEALER.address, 1_000_000_000);
}

/** Opens the page with a funded wallet, connected and signed in under a name. */
async function join(page: Page, wallet: TestWallet, path: string) {
  await installTestWallet(page, wallet, { signMessage: true });
  await page.goto(path);
  await page.getByRole('banner').getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Test Wallet' }).click();
  const form = page.getByRole('dialog', { name: 'Take a seat' });
  const name = `e2e_${Math.random().toString(36).slice(2, 10)}`;
  await form.getByLabel('Username').fill(name);
  await form.getByLabel('I am 18 or older').check();
  await form.getByRole('button', { name: 'Sign & join' }).click();
  await expect(form).toBeHidden();
  return name;
}

/** Buys the lowest buy-in at the free seat `seat` (from 1). */
async function sit(page: Page, seat: number) {
  await page.getByRole('button', { name: `Sit at seat ${seat}` }).click();
  await page
    .getByRole('dialog', { name: 'Buy chips' })
    .getByRole('button', { name: /^Buy in for ◎/ })
    .click();
  await expect(toasts(page).getByText('Chips bought')).toBeVisible();
}

const balance = async (wallet: TestWallet) => (await rpc<{ value: number }>('getBalance', [wallet.address])).value;

// A table from its opening to its prize: one player opens it with their terms
// and sits, another buys in, a third page watches without a wallet and never
// sees a hole card. They chat, both players go all in, and the table pays the
// winner's wallet.
test('two players play a poker table to its prize while a third watches', async ({ browser }) => {
  test.setTimeout(300_000);
  await installTestDealer();
  const [alice, bob] = [createTestWallet(), createTestWallet()];
  await Promise.all([alice, bob].map((wallet) => airdrop(wallet.address, 2_000_000_000)));
  const [a, b, watcher] = await Promise.all([1, 2, 3].map(async () => (await browser.newContext()).newPage()));
  const errors = [a, b, watcher].map((page) => watchForPageErrors(page!));

  // Alice opens a table: one paid place, no late entry, so the first player out ends it.
  const aliceName = await join(a!, alice, '/poker');
  await a!.getByTestId('poker-open').click();
  const terms = a!.getByRole('dialog', { name: 'Open a table' });
  await terms.getByLabel('Late entry (minutes)').fill('0');
  await terms.getByLabel('Late entry (minutes)').blur();
  await expect(terms.getByText('Of the chips sold: 5% house, 5% you, 90% prizes.')).toBeVisible();
  await terms.getByRole('button', { name: 'Open the table' }).click();
  await expect(a!).toHaveURL(/\/poker\/[1-9A-HJ-NP-Za-km-z]{32,44}$/);
  const url = a!.url();
  await sit(a!, 1);

  // The table is in everyone's list; the watcher opens it from there.
  await watcher!.goto('/poker');
  await watcher!
    .getByRole('link', { name: /1\/6 players/ })
    .first()
    .click();
  await expect(watcher!).toHaveURL(url);
  await expect(watcher!.getByTestId('poker-status')).toHaveText(/Waiting for players/);

  const bobName = await join(b!, bob, url);
  await sit(b!, 2);
  await expect(toasts(watcher!).getByText(`@${bobName} sat down`)).toBeVisible();
  await expect(watcher!.getByTestId('poker-status')).toHaveText(/First hand in \d+s/);

  // The chat: anyone signed in writes to the viewers, the players to the players; the watcher only reads.
  await b!.getByPlaceholder('Say something…').fill('good luck');
  await b!.getByPlaceholder('Say something…').press('Enter');
  await expect(a!.getByTestId('poker-chat')).toContainText('good luck');
  await expect(watcher!.getByTestId('poker-chat')).toContainText('good luck');
  await a!.getByRole('tab', { name: /Players/ }).click();
  await a!.getByPlaceholder('Say something…').fill('you too');
  await a!.getByPlaceholder('Say something…').press('Enter');
  await watcher!.getByRole('tab', { name: /Players/ }).click();
  await expect(watcher!.getByTestId('poker-chat')).toContainText('you too');
  await expect(watcher!.getByPlaceholder('Say something…')).toHaveCount(0);

  // The first hand: each player sees their own two cards, the watcher nobody's.
  const before = { [alice.address]: await balance(alice), [bob.address]: await balance(bob) };
  await expect(a!.getByTestId('poker-status')).toHaveText(/Your move|to move/, { timeout: 60_000 });
  const down = (page: Page, seat: number) =>
    page.getByTestId(`poker-seat-${seat}`).getByRole('img', { name: 'Face-down card' });
  await expect(down(watcher!, 0)).toHaveCount(2);
  await expect(down(watcher!, 1)).toHaveCount(2);
  await expect(down(a!, 0)).toHaveCount(0);
  await expect(down(a!, 1)).toHaveCount(2);
  await expect(down(b!, 1)).toHaveCount(0);

  // Both go all in, hand after hand (a split pot deals another), until one has every chip.
  const places = watcher!.getByTestId('poker-places');
  while (!(await places.isVisible())) {
    for (const page of [a!, b!]) {
      if ((await page.getByTestId('poker-status').textContent())?.trim() !== 'Your move') continue;
      const actions = page.getByTestId('poker-actions');
      const all = actions.getByRole('button', { name: 'All in', exact: true });
      if (await all.isVisible()) await all.click();
      await actions
        .getByRole('button', { name: /^All in, / })
        .click({ timeout: 2_000 })
        .catch(() => {});
    }
    await watcher!.waitForTimeout(500);
  }

  // The table pays the winner's wallet: the chips sold, less the house's 5% and Alice's 5%.
  await expect(places).toContainText(/1\. @e2e_/);
  await expect(toasts(watcher!).getByText(/@e2e_\w+ wins ◎0\.18/)).toBeVisible({ timeout: 60_000 });
  const winner = (await places.textContent())!.includes(`1. @${aliceName}`) ? alice : bob;
  await expect(toasts(winner === alice ? a! : b!).getByText(/You won ◎0\.18/)).toBeVisible();
  expect((await balance(winner)) - before[winner.address]!).toBe(winner === alice ? 190_000_000 : 180_000_000);
  // Alice's royalty, whoever won.
  if (winner === bob) expect((await balance(alice)) - before[alice.address]!).toBe(10_000_000);
  expect(errors).toEqual([[], [], []]);
});
