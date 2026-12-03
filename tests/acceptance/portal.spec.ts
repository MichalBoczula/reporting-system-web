import { test, expect } from '@playwright/test';
import { identity, edition } from './support/browser';
test('reader signs in, filters editions, retrieves both files and signs out', async ({
  page,
}, info) => {
  await identity(page, ['Reports.Read'], 'fixture-access', false);
  const item = edition('h1', 'Half-year board report', 2);
  await page.route('**/api/v1/editions**', async (r) => {
    expect(r.request().headers().authorization).toBe('Bearer fixture-access');
    const u = new URL(r.request().url());
    if (u.pathname.includes('/files/'))
      return r.fulfill({
        body: 'office-file',
        contentType: 'application/octet-stream',
      });
    return r.fulfill({
      json: {
        editions:
          u.searchParams.get('period_type') === 'annual'
            ? []
            : u.searchParams.get('latest') === 'true'
              ? [item]
              : [item, edition('old', 'Half-year board report', 1)],
      },
    });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Sign in with Microsoft' }).click();
  await expect(
    page.getByRole('heading', { name: 'Edition library' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Report runs' })).toHaveCount(0);
  await expect(page.getByRole('row')).toHaveCount(3);
  await page.screenshot({
    path: info.outputPath('edition-library.png'),
    fullPage: true,
  });
  for (const [button, ext] of [
    ['Excel report', 'xlsx'],
    ['PowerPoint', 'pptx'],
  ]) {
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: button, exact: true }).click(),
    ]);
    expect(file.suggestedFilename()).toBe(item.name + '.' + ext);
  }
  await page.getByRole('button', { name: 'Annual', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'No published editions' }),
  ).toBeVisible();
  await page.goto('/runs');
  await expect(
    page.getByText('Your account does not have permission to view this page.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(
    page.getByRole('button', { name: 'Sign in with Microsoft' }),
  ).toBeVisible();
});
test('loading, forbidden and service failure can be retried', async ({
  page,
}) => {
  await identity(page);
  let status = 403;
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  await page.route('**/api/v1/editions**', async (r) => {
    await gate;
    return r.fulfill({
      status,
      json:
        status === 200
          ? { editions: [] }
          : { detail: status === 403 ? 'Denied' : 'Catalog unavailable' },
    });
  });
  await page.goto('/editions');
  await expect(page.getByText('Loading editions…')).toBeVisible();
  release();
  await expect(page.getByRole('alert')).toContainText('permission');
  status = 503;
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByRole('alert')).toContainText('Catalog unavailable');
  status = 200;
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(
    page.getByRole('heading', { name: 'No published editions' }),
  ).toBeVisible();
});
test('operator retries a lost reply and resumes with corrected pins', async ({
  page,
}) => {
  await identity(page, ['Reports.Generate']);
  const keys: string[] = [];
  let resumed = false;
  await page.route('**/api/v1/runs**', async (r) => {
    const req = r.request(),
      url = new URL(req.url());
    if (req.method() === 'POST' && url.pathname.endsWith('/runs')) {
      keys.push(req.headers()['idempotency-key']);
      if (keys.length === 1) return r.abort('failed');
      return r.fulfill({
        status: 202,
        headers: { 'X-Manifest-Hash': 'a'.repeat(64) },
        json: { run_id: 'r-01', status: 'queued', reason: null },
      });
    }
    if (url.pathname.endsWith('/resume')) {
      expect(req.postDataJSON()).toEqual({
        expected_manifest: 'a'.repeat(64),
        replacement_manifest: 'b'.repeat(64),
      });
      resumed = true;
    }
    return r.fulfill({
      headers: { 'X-Manifest-Hash': (resumed ? 'b' : 'a').repeat(64) },
      json: {
        run_id: 'r-01',
        status: resumed ? 'published' : 'blocked',
        reason: resumed ? null : 'Missing Sales 2026-06',
      },
    });
  });
  await page.goto('/runs');
  await page.getByRole('button', { name: 'Start run' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Start run' }).click();
  await expect(page.getByText('Missing Sales 2026-06')).toBeVisible();
  expect(new Set(keys).size).toBe(1);
  expect(keys).toHaveLength(2);
  await page.getByLabel('Replacement manifest SHA-256').fill('b'.repeat(64));
  await page.getByRole('button', { name: 'Resume run' }).click();
  await expect(page.getByText('This edition is published.')).toBeVisible();
});
test('failed run can retry same input and reopen by ID', async ({ page }) => {
  await identity(page, ['Reports.Generate']);
  let done = false;
  await page.route('**/api/v1/runs/**', (r) => {
    if (r.request().method() === 'POST') {
      expect(r.request().postDataJSON().replacement_manifest).toBeNull();
      done = true;
    }
    return r.fulfill({
      headers: { 'X-Manifest-Hash': 'a'.repeat(64) },
      json: {
        run_id: 'previous',
        status: done ? 'published' : 'failed',
        reason: done ? null : 'Inference unavailable',
      },
    });
  });
  await page.goto('/runs');
  await page.getByRole('textbox', { name: 'Run ID' }).fill('previous');
  await page.getByRole('button', { name: 'Look up' }).click();
  await expect(page.getByText('Inference unavailable')).toBeVisible();
  await page.getByRole('button', { name: 'Resume run' }).click();
  await expect(page.getByText('This edition is published.')).toBeVisible();
});
test('mobile reader can open the workspace navigation', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await identity(page, ['Reports.Read']);
  await page.route('**/api/v1/editions**', (r) =>
    r.fulfill({
      json: { editions: [edition('h1', 'Half-year board report', 2)] },
    }),
  );
  await page.goto('/editions');
  await expect(
    page.getByRole('button', { name: 'Excel report', exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.screenshot({
    path: info.outputPath('mobile-library.png'),
    fullPage: true,
  });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeInViewport();
});
