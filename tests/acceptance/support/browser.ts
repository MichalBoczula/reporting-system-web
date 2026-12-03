import { type Page } from '@playwright/test';
export async function identity(
  page: Page,
  roles = ['Reports.Read', 'Reports.Generate'],
  token = 'fixture-access',
  signed = true,
) {
  await page.route('**/__test/**', async (route) => {
    const name = new URL(route.request().url()).pathname;
    if (name.endsWith('/sign-in')) signed = true;
    if (name.endsWith('/sign-out')) signed = false;
    await route.fulfill({
      json: {
        user: signed ? { id: 'reviewer', name: 'Alex Morgan', roles } : null,
        token,
      },
    });
  });
}
export function edition(id: string, name: string, revision: number) {
  return {
    edition_id: id,
    name,
    period_type: 'half_year',
    period: { from_month: '2026-01', through_month: '2026-06' },
    revision,
    xlsx: {
      name: name + '.xlsx',
      download_path: '/api/v1/editions/' + id + '/files/xlsx',
    },
    pptx: {
      name: name + '.pptx',
      download_path: '/api/v1/editions/' + id + '/files/pptx',
    },
  };
}
