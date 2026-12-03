import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { identity } from './support/browser';
test('merged API publishes H1 and serves both Office downloads', async ({
  page,
}) => {
  test.skip(
    !process.env.RS_TOKEN_FILE,
    'Requires the merged API integration environment',
  );
  test.setTimeout(90000);
  await identity(
    page,
    undefined,
    readFileSync(process.env.RS_TOKEN_FILE!, 'utf8').trim(),
  );
  await page.goto('/runs');
  await page.getByRole('combobox', { name: /Period type/ }).click();
  await page.getByRole('option', { name: 'Half-year' }).click();
  for (const [label, value] of [
    ['Report start', '2026-01'],
    ['Report end', '2026-06'],
    ['Comparison start', '2025-01'],
    ['Comparison end', '2025-06'],
  ])
    await page.getByLabel(label).fill(value);
  await page.getByRole('button', { name: 'Start run' }).click();
  await expect(page.getByText('This edition is published.')).toBeVisible({
    timeout: 60000,
  });
  await page.getByRole('link', { name: 'Edition library' }).click();
  await expect(
    page.getByRole('heading', { name: 'Half-year board report' }),
  ).toBeVisible();
  for (const [button, ext] of [
    ['Excel report', 'xlsx'],
    ['PowerPoint', 'pptx'],
  ]) {
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: button, exact: true }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(new RegExp(ext + '$'));
    expect(
      readFileSync((await download.path())!)
        .subarray(0, 2)
        .toString(),
    ).toBe('PK');
  }
});
