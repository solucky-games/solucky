import { expect, type Page, test } from '@playwright/test';
import { BACCARAT, findGamePda, getGameDecoder, tableSplit } from '@solucky/client';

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

/** Baccarat's minimum entry and fee on the local chain. */
async function game() {
  const [address] = await findGamePda({ kind: BACCARAT });
  const { value } = await rpc<{ value: { data: [string, string] } }>('getAccountInfo', [
    address,
    { encoding: 'base64' },
  ]);
  return getGameDecoder().decode(Buffer.from(value.data[0], 'base64'));
}

// A table from its opening to its pot: one player opens it one against one
// and sits with the Player, another is invited and sits with the Banker, a
// third page watches without a wallet. The site deals from the chain, all
// three see the same hand, and the program pays the winner and the creator.
test('two players play a hand of baccarat while a third watches', async ({ browser }) => {
  test.setTimeout(180_000);
  // The site sends the deal with its own key: it needs SOL for the fee.
  await airdrop(TEST_DEALER.address, 1_000_000_000);
  const { ticketPrice: entry, feeBps } = await game();
  const [alice, bob] = [createTestWallet(), createTestWallet()];
  await Promise.all([alice, bob].map((wallet) => airdrop(wallet.address, Number(entry) + 1_000_000_000)));
  const [a, b, watcher] = (await Promise.all([1, 2, 3].map(async () => (await browser.newContext()).newPage()))) as [
    Page,
    Page,
    Page,
  ];
  const errors = [a, b, watcher].map(watchForPageErrors);

  const [, bobName] = await Promise.all([join(a, alice, '/baccarat'), join(b, bob, '/baccarat')]);
  await watcher.goto('/baccarat');
  // Both are in the room, by name.
  await expect(a.getByTestId('baccarat-people').getByText(`@${bobName}`)).toBeVisible();

  await a.getByTestId('baccarat-open').click();
  await a
    .getByTestId('baccarat-terms')
    .getByRole('button', { name: /^Open and sit for ◎/ })
    .click();
  await expect(a).toHaveURL(/\/baccarat\/[1-9A-HJ-NP-Za-km-z]{32,44}$/);
  const path = new URL(a.url()).pathname;
  const table = path.split('/').pop()!;
  await expect(a.getByTestId('baccarat-status')).toHaveText('Waiting for players');

  // The watcher finds it on the floor; Bob gets an invitation.
  await watcher.getByTestId(`baccarat-floor-${table}`).click();
  await expect(watcher.getByTestId('baccarat-table')).toBeVisible();
  await a
    .getByTestId('baccarat-people')
    .getByRole('listitem')
    .filter({ hasText: `@${bobName}` })
    .getByRole('button', { name: 'Invite' })
    .click();
  await toasts(b).getByRole('button', { name: 'See the table' }).click();
  await expect(b).toHaveURL(new RegExp(`${path}$`));

  // The room's chat: the watcher reads, and cannot write.
  await a.getByPlaceholder('Say something…').fill('good luck');
  await a.getByRole('button', { name: 'Send' }).click();
  await expect(watcher.getByTestId('poker-chat').getByText('good luck')).toBeVisible();
  await expect(watcher.getByPlaceholder('Say something…')).toHaveCount(0);

  const before = [await balance(alice), await balance(bob)];
  await b.getByTestId('baccarat-join-1').click();

  // The last seat is paid: the hand is dealt and everyone sees how it ended.
  const outcomes = await Promise.all(
    [a, b, watcher].map(async (page) => {
      const outcome = page.getByTestId('baccarat-outcome');
      await expect(outcome).toBeVisible({ timeout: 90_000 });
      return outcome.textContent();
    }),
  );
  expect(new Set(outcomes.map((text) => text?.trim())).size).toBe(1);
  const outcome = outcomes[0]!.trim();
  expect(outcome).toMatch(/^(Player wins|Banker wins|Tie)$/);
  // The totals on the felt agree with it.
  const totals = await Promise.all(
    [0, 1].map(async (s) => Number(await watcher.getByTestId(`baccarat-total-${s}`).textContent())),
  );
  expect(outcome).toBe(totals[0]! > totals[1]! ? 'Player wins' : totals[0]! < totals[1]! ? 'Banker wins' : 'Tie');
  await expect(watcher.getByTestId('baccarat-road').getByRole('listitem')).toHaveCount(1);

  // The program paid: the winner's share, a tenth to Alice for her table, or the entry back on a tie.
  const { prize, royalty } = tableSplit(2n * entry, feeBps);
  const got = [(await balance(alice)) - before[0]!, (await balance(bob)) - before[1]!].map(BigInt);
  // Bob paid his entry and a network fee after `before`.
  const bobNet = got[1]! + entry;
  if (outcome === 'Tie') {
    expect(got[0]).toBe(entry);
    expect(bobNet > entry - 100_000n).toBe(true);
  } else if (outcome === 'Player wins') {
    expect(got[0]).toBe(prize + royalty);
    expect(bobNet <= 0n).toBe(true);
  } else {
    expect(got[0]).toBe(royalty);
    expect(bobNet > prize - 100_000n).toBe(true);
  }
  await expect(a.getByTestId('baccarat-result')).toHaveText(
    outcome === 'Tie' ? /^A tie: your ◎/ : outcome === 'Player wins' ? /^You won ◎/ : /^You lost ◎/,
  );
  expect(errors).toEqual([[], [], []]);
});
