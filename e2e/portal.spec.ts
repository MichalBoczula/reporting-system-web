import { expect, test } from '@playwright/test';

test('opens the board reports portal', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Board reports' })).toBeVisible();
});
