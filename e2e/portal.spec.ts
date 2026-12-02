import { expect, test } from '@playwright/test';

test('opens the board reports portal', async ({ page }) => {
  await page.goto('/');
  const heading = page.getByRole('heading', { name: 'Board reports' });
  await expect(heading).toBeVisible();
});
