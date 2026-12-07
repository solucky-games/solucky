import { expect, type Page, test } from '@playwright/test';

import {
  airdrop,
  createTestWallet,
  installTestWallet,
  type TestWallet,
  watchForPageErrors,
  giveChips,
  chipsOf,
} from './support';

async function seat(page: Page, wallet: TestWallet) {
  await installTestWallet(page, wallet);
  await page.goto('/queens');
  await page.getByRole('banner').getByRole('button', { name: 'Connect wallet' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Test Wallet' }).click();
  await expect(page.getByRole('banner').getByText(wallet.address.slice(0, 4))).toBeVisible();
}

const status = (page: Page) => page.getByTestId('queens-status');
const board = (page: Page) => page.getByRole('group', { name: 'Queens board' });
/** Sits two fresh wallets down in the first mode (the lowest entry, one minute each): the opener's page, then the joiner's. */
async function sitDown(opener: Page, joiner: Page) {
  await opener.getByTestId('queens-mode').first().click();
  await expect(status(opener)).toHaveText('Waiting for a player…');
  await expect(joiner.getByTestId('queens-mode').first()).toContainText('A player is waiting');
  await joiner.getByTestId('queens-mode').first().click();
  // Dealt: the buttons under the 3D board are the board both play on here.
  for (const page of [opener, joiner]) {
    await expect(status(page)).toHaveText(/The clock starts in|Your move|Their move/);
    await page.getByRole('button', { name: 'Flat board' }).click();
  }
}

/** The page whose turn it is, then the other: only the seat to move has a board it can press. */
async function byTurn(a: Page, b: Page): Promise<[Page, Page]> {
  await expect
    .poll(
      async () =>
        (await board(a).locator('button:enabled').count()) + (await board(b).locator('button:enabled').count()),
    )
    .toBe(64);
  return (await board(a).locator('button:enabled').count()) ? [a, b] : [b, a];
}

// Two players sit down at one match: it is dealt, the seat to move moves its
// king and the other sees it, a visitor watches, one resigns and the other is
// paid. Then a rematch, which they agree to draw.
test('queens: two players are dealt a match, move, and settle it', async ({ browser }) => {
  const [alice, bob] = [createTestWallet(), createTestWallet()];
  await Promise.all([airdrop(alice.address, 2_000_000_000), airdrop(bob.address, 2_000_000_000)]);
  await Promise.all([giveChips(alice.address, 100_000n), giveChips(bob.address, 100_000n)]);
  const opener = await (await browser.newContext()).newPage();
  const joiner = await (await browser.newContext()).newPage();
  const watcher = await (await browser.newContext()).newPage();
  const errors = [opener, joiner, watcher].map(watchForPageErrors);
  await seat(opener, alice);
  await seat(joiner, bob);
  await sitDown(opener, joiner);

  // The seat to move steps its king to a square the board marks; the other page sees the move.
  const [mover, other] = await byTurn(opener, joiner);
  await board(mover).getByRole('button', { name: /king/ }).and(board(mover).locator('button:enabled')).first().click();
  const picked = board(mover).locator('[aria-pressed="true"]');
  // The first king pressed may be the other side's: press the one that can move.
  if (!(await picked.count())) await board(mover).getByRole('button', { name: /king/ }).last().click();
  await board(mover).locator('[data-target]').first().click();
  await expect(status(other)).toHaveText('Your move');
  await expect(status(mover)).toHaveText('Their move');

  // Anyone can watch a match by its address.
  await watcher.goto(new URL(opener.url()).pathname);
  await expect(status(watcher)).toHaveText(/^Move \d+$/);

  // Resigning gives the other seat both entries less the fee, paid without anyone asking.
  await other.getByRole('button', { name: 'Resign', exact: true }).click();
  await other.getByRole('button', { name: 'Resign and lose the match' }).click();
  await expect(status(other)).toHaveText('You lost 100 chips');
  await expect(status(mover)).toHaveText('You won 190 chips');
  const winner = mover === opener ? alice : bob;
  await expect.poll(async () => (await chipsOf(winner.address)).chips).toBe(100_090n);

  // A rematch: one asks, the other accepts, and a new match is dealt.
  await other.getByRole('button', { name: 'Rematch' }).click();
  await expect(status(other)).toHaveText('Waiting for a player…');
  await mover.getByRole('button', { name: 'Accept the rematch' }).click();
  for (const page of [opener, joiner]) {
    await expect(status(page)).toHaveText(/The clock starts in|Your move|Their move/);
  }

  // They agree to a draw: each entry goes back.
  await other.getByRole('button', { name: 'Offer a draw' }).click();
  await mover.getByRole('button', { name: 'Accept the draw' }).click();
  await expect(status(mover)).toHaveText('Draw');
  await expect(status(other)).toHaveText('Draw');
  await expect(mover.getByText('Draw agreed')).toBeVisible();
  expect(errors.flat()).toEqual([]);
});

// Nobody came: the opener takes the match back, entry and all.
test('queens: a waiting match can be cancelled', async ({ browser }) => {
  const alice = createTestWallet();
  await airdrop(alice.address, 2_000_000_000);
  await giveChips(alice.address, 100_000n);
  const page = await (await browser.newContext()).newPage();
  const errors = watchForPageErrors(page);
  await seat(page, alice);
  // Another clock than the match above, so nobody waits in this mode.
  await page.getByTestId('queens-mode').nth(2).click();
  await expect(status(page)).toHaveText('Waiting for a player…');
  await page.getByRole('button', { name: 'Cancel and take the entry back' }).click();
  await expect(page).toHaveURL(/\/queens$/);
  await expect.poll(async () => (await chipsOf(alice.address)).chips).toBe(100_000n);
  expect(errors).toEqual([]);
});

// Two players open a match each in the same mode before either sees the other's:
// one of them swaps over to the other's board, in one transaction.
test('queens: two players who both opened a match get to one board', async ({ browser }) => {
  const [alice, bob] = [createTestWallet(), createTestWallet()];
  await Promise.all([airdrop(alice.address, 2_000_000_000), airdrop(bob.address, 2_000_000_000)]);
  await Promise.all([giveChips(alice.address, 100_000n), giveChips(bob.address, 100_000n)]);
  const first = await (await browser.newContext()).newPage();
  const second = await (await browser.newContext()).newPage();
  const errors = [first, second].map(watchForPageErrors);
  await seat(first, alice);
  await seat(second, bob);
  // The middle mode, where nobody waits.
  await Promise.all([
    first.getByTestId('queens-mode').nth(4).click(),
    second.getByTestId('queens-mode').nth(4).click(),
  ]);
  // Whoever is offered the other's match takes it. (They may have met already, had one seen the other in time.)
  const swap = first.getByRole('button', { name: /^A player is waiting · Join for \d/ });
  await swap.click({ timeout: 15_000 }).catch(() => {});
  for (const page of [first, second]) {
    await expect(status(page)).toHaveText(/The clock starts in|Your move|Their move/);
  }
  expect(new URL(first.url()).pathname).toBe(new URL(second.url()).pathname);
  expect(errors.flat()).toEqual([]);
});
