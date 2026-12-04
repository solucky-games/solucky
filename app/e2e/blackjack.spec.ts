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

const balance = async (wallet: TestWallet) => (await rpc<{ value: number }>('getBalance', [wallet.address])).value;
const SOL = 1_000_000_000;

// A table from a challenge to its pot: two players are in the room, one
// challenges the other, who takes the seat from the invitation. A third page
// watches from the floor and never sees a hidden card. They chat, play until
// a side wins a hand, and the program pays: 80% to the winner, 10% to who
// opened the table.
test('a player challenges another to a blackjack table, played to its pot while a third watches', async ({
  browser,
}) => {
  test.setTimeout(300_000);
  await installTestDealer();
  const [alice, bob] = [createTestWallet(), createTestWallet()];
  await Promise.all([alice, bob].map((wallet) => airdrop(wallet.address, 2 * SOL)));
  const [a, b, watcher] = await Promise.all([1, 2, 3].map(async () => (await browser.newContext()).newPage()));
  const errors = [a, b, watcher].map((page) => watchForPageErrors(page!));

  const aliceName = await join(a!, alice, '/blackjack');
  await expect(a!.getByRole('heading', { name: 'Blackjack', level: 1 })).toBeVisible();
  const bobName = await join(b!, bob, '/blackjack');

  // Both are in the room. Alice challenges Bob: one against one, the first hand takes it.
  await a!.getByRole('button', { name: `Challenge @${bobName}` }).click();
  const terms = a!.getByRole('dialog', { name: `Challenge @${bobName}` });
  await terms.getByRole('button', { name: 'First to 1' }).click();
  await expect(terms.getByText(/the pot is ◎0\.2: ◎0\.16 to each winner/)).toBeVisible();
  await terms.getByRole('button', { name: /^Open and sit for ◎0\.1/ }).click();
  await expect(a!).toHaveURL(/\/blackjack\/[1-9A-HJ-NP-Za-km-z]{32,44}$/);
  const url = a!.url();
  await expect(a!.getByTestId('blackjack-status')).toHaveText('Waiting for players: 1 of 2');

  // The table is on the room's floor; the watcher walks up to it.
  await watcher!.goto('/blackjack');
  await watcher!
    .getByTestId('blackjack-floor')
    .getByRole('link', { name: `The table of @${aliceName}` })
    .click();
  await expect(watcher!).toHaveURL(url);

  // Bob takes the invitation, and the free seat for the entry.
  const before = { alice: await balance(alice), bob: await balance(bob) };
  await toasts(b!).getByRole('link', { name: 'See the table' }).click();
  await expect(b!).toHaveURL(url);
  await b!.getByRole('button', { name: /^Sit at seat 2 for ◎0\.1/ }).click();
  await expect(toasts(b!).getByText('You are seated')).toBeVisible();
  await expect(toasts(watcher!).getByText(`@${bobName} sat down`)).toBeVisible();

  // The hand is dealt: each player sees their own two cards, the watcher one of each.
  const cards = (page: Page) =>
    page.locator('[data-testid^=blackjack-seat]').getByRole('img', { name: / of |Face-down/ });
  const hidden = (page: Page) => cards(page).and(page.getByLabel('Face-down card'));
  for (const page of [a!, b!, watcher!]) await expect(cards(page)).toHaveCount(4, { timeout: 60_000 });
  await expect(hidden(watcher!)).toHaveCount(2);
  await expect(hidden(a!)).toHaveCount(1);
  await expect(hidden(b!)).toHaveCount(1);

  // The chat: Bob writes to the players, and Alice reads it.
  await b!.getByRole('tab', { name: /Players/ }).click();
  await b!.getByPlaceholder('Say something…').fill('good luck');
  await b!.getByPlaceholder('Say something…').press('Enter');
  await a!.getByRole('tab', { name: /Players/ }).click();
  await expect(a!.getByTestId('poker-chat').getByText('good luck')).toBeVisible();

  // Both stand, each on their move, until a hand is not a push and a side takes the table.
  const result = watcher!.getByTestId('blackjack-result');
  await expect(async () => {
    for (const page of [a!, b!]) {
      const stand = page.getByRole('button', { name: 'Stand' });
      if (await stand.isEnabled().catch(() => false)) await stand.click();
    }
    await expect(result).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 120_000 });
  await expect(result).toContainText(/Side [AB] wins the table/);
  await expect(result).toContainText('◎0.16 to each winner', { timeout: 60_000 });
  await expect(hidden(watcher!)).toHaveCount(0);

  // The program paid: the winner 80% of the two entries, Alice 10% for her table (less Bob's entry and fee).
  const aliceWon = (await result.textContent())!.includes('Side A');
  const gained = { alice: (await balance(alice)) - before.alice, bob: (await balance(bob)) - before.bob };
  expect(gained.alice).toBe(aliceWon ? 0.18 * SOL : 0.02 * SOL);
  expect(gained.bob).toBeGreaterThan((aliceWon ? -0.1 : 0.06) * SOL - 0.001 * SOL);
  expect(gained.bob).toBeLessThanOrEqual((aliceWon ? -0.1 : 0.06) * SOL);

  for (const seen of errors) expect(seen).toEqual([]);
});

// Teams: a two against two table fills seat by seat from its page, and the pot is shared by the winning pair.
test('four players fill a two against two blackjack table and the winning side shares its pot', async ({ browser }) => {
  test.setTimeout(300_000);
  await installTestDealer();
  const wallets = [1, 2, 3, 4].map(() => createTestWallet());
  await Promise.all(wallets.map((wallet) => airdrop(wallet.address, 2 * SOL)));
  const pages = await Promise.all(wallets.map(async () => (await browser.newContext()).newPage()));
  const errors = pages.map((page) => watchForPageErrors(page));

  await join(pages[0]!, wallets[0]!, '/blackjack');
  await pages[0]!.getByTestId('blackjack-open').click();
  const terms = pages[0]!.getByRole('dialog', { name: 'Open a table' });
  await terms.getByRole('button', { name: '2 v 2' }).click();
  await terms.getByRole('button', { name: 'First to 1' }).click();
  await terms.getByRole('button', { name: /^Open and sit for ◎0\.1/ }).click();
  await expect(pages[0]!).toHaveURL(/\/blackjack\/[1-9A-HJ-NP-Za-km-z]{32,44}$/);
  const url = pages[0]!.url();

  for (const i of [1, 2, 3]) {
    await join(pages[i]!, wallets[i]!, url);
    await pages[i]!.getByRole('button', { name: new RegExp(`^Sit at seat ${i + 1} for ◎0\\.1`) }).click();
    await expect(toasts(pages[i]!).getByText('You are seated')).toBeVisible();
  }
  const before = await Promise.all(wallets.map(balance));
  await expect(pages[0]!.getByTestId('blackjack-pot')).toContainText('0.4');

  const result = pages[0]!.getByTestId('blackjack-result');
  await expect(async () => {
    for (const page of pages) {
      const stand = page.getByRole('button', { name: 'Stand' });
      if (await stand.isEnabled().catch(() => false)) await stand.click();
    }
    await expect(result).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 180_000 });
  await expect(result).toContainText('◎0.16 to each winner', { timeout: 60_000 });

  // Of the ◎0.4: ◎0.16 to each of the winning pair, ◎0.04 to the creator (seat 1, on side A).
  const sideA = (await result.textContent())!.includes('Side A');
  const gained = await Promise.all(wallets.map(async (wallet, i) => (await balance(wallet)) - before[i]!));
  expect(gained).toEqual((sideA ? [0.2, 0.16, 0, 0] : [0.04, 0, 0.16, 0.16]).map((sol) => Math.round(sol * SOL)));
  for (const seen of errors) expect(seen).toEqual([]);
});
