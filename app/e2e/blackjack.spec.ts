import { expect, type Page, test } from '@playwright/test';

import { watchForPageErrors } from './support';

const RESULT = /^(You win|You lose|Push)$/;

/** The score as this page shows it: its own hands won, then the opponent's. */
async function score(page: Page): Promise<[number, number]> {
  const text = await page.getByText(/^Score \d+–\d+$/).textContent();
  const [, you, them] = text!.match(/(\d+)–(\d+)/)!;
  return [Number(you), Number(them)];
}

// Two players sit at a blackjack table over the live socket. Each sees their
// own two cards and one of the other's, then both stand and the hand is
// settled the same way on both sides. One leaves; the other hears it.
test('two players play a hand of blackjack, live', async ({ browser }) => {
  const alice = await (await browser.newContext()).newPage();
  const bob = await (await browser.newContext()).newPage();
  const errors = [watchForPageErrors(alice), watchForPageErrors(bob)];
  const players = [alice, bob];

  await alice.goto('/blackjack');
  await expect(alice.getByRole('heading', { name: 'Blackjack', level: 1 })).toBeVisible();
  await alice.getByRole('button', { name: 'Find an opponent' }).click();
  await expect(alice.getByText('Waiting for an opponent…')).toBeVisible();

  await bob.goto('/blackjack');
  await bob.getByRole('button', { name: 'Find an opponent' }).click();

  for (const page of players) {
    const table = page.getByRole('region', { name: /Blackjack table/ });
    await expect(table.getByRole('list', { name: 'Your hand' }).getByRole('img')).toHaveCount(2);
    await expect(
      table.getByRole('list', { name: 'Your hand' }).getByRole('img', { name: 'Face-down card' }),
    ).toHaveCount(0);
    await expect(table.getByRole('list', { name: 'Their hand' }).getByRole('img')).toHaveCount(2);
    await expect(
      table.getByRole('list', { name: 'Their hand' }).getByRole('img', { name: 'Face-down card' }),
    ).toHaveCount(1);
  }

  // Both stand, each on their move. A blackjack stands at the deal, so one of them may have none.
  await expect(async () => {
    for (const page of players) {
      const stand = page.getByRole('button', { name: 'Stand' });
      if (await stand.isEnabled({ timeout: 200 }).catch(() => false)) await stand.click({ timeout: 1_000 });
    }
    for (const page of players) await expect(page.getByText(RESULT)).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 20_000 });

  // The same hand on both sides: one's win is the other's loss, and the score mirrors.
  const [a, b] = await Promise.all(players.map((page) => page.getByText(RESULT).textContent()));
  expect({ a, b }).toEqual(
    a === 'Push' ? { a: 'Push', b: 'Push' } : { a, b: a === 'You win' ? 'You lose' : 'You win' },
  );
  const [scoreA, scoreB] = await Promise.all(players.map(score));
  expect(scoreA).toEqual([scoreB[1], scoreB[0]]);
  for (const page of players) {
    await expect(
      page.getByRole('list', { name: 'Their hand' }).getByRole('img', { name: 'Face-down card' }),
    ).toHaveCount(0);
  }

  await bob.getByRole('button', { name: 'Leave' }).click();
  await expect(alice.getByText('Your opponent left')).toBeVisible();
  await expect(alice.getByRole('button', { name: 'Find an opponent' })).toBeEnabled();
  expect(errors).toEqual([[], []]);
});
