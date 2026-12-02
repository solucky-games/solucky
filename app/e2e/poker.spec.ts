import { expect, test } from '@playwright/test';

import { watchForPageErrors } from './support';

// Poker before it opens: its glass table dealt as it will look, and nothing to play.
test('the poker table is a mock-up', async ({ page }) => {
  const errors = watchForPageErrors(page);
  await page.goto('/poker');
  await expect(page.getByRole('heading', { name: 'Poker', level: 1 })).toBeVisible();

  const table = page.getByRole('region', { name: /Poker table/ });
  await expect(table.getByRole('img', { name: 'Ace of spades' })).toBeVisible();
  await expect(table.getByRole('list', { name: 'Board' }).getByRole('img')).toHaveCount(5);
  // The five other seats' two cards each, and the river.
  await expect(table.getByRole('img', { name: 'Face-down card' })).toHaveCount(11);
  for (const move of ['Fold', 'Check', 'Raise']) await expect(table.getByRole('button', { name: move })).toBeDisabled();
  expect(errors).toEqual([]);
});
