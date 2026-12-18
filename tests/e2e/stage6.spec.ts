import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'en-US' });

/** Walks a case: picks the first option at each decision, then presses Next until the one-minute screen. */
async function walkToOneMinute(page: Page) {
  for (let guard = 0; guard < 40; guard += 1) {
    if (await page.getByRole('button', { name: 'Complete case' }).isVisible()) return;
    if (await page.getByRole('heading', { name: 'What would you do?' }).isVisible()) {
      await page.locator('.brief-options button').first().click();
    }
    await page.getByRole('button', { name: 'Next', exact: true }).click();
  }
  throw new Error('one-minute screen not reached');
}

test('ten cases and a CRM skill filter (AC-BB-1, AC-BB-5)', async ({ page }) => {
  await page.goto('./#/blackbox');
  await expect(page.locator('.bb-list > li')).toHaveCount(11);
  await page.getByRole('button', { name: 'Leadership' }).click();
  const filtered = await page.locator('.bb-list > li').count();
  expect(filtered).toBeGreaterThan(0);
  expect(filtered).toBeLessThan(11);
});

test('case flow ends with the one-minute exercise and shows completion (AC-BB-4, AC-BB-7)', async ({
  page,
}) => {
  await page.goto('./#/blackbox');
  await page.locator('.bb-list > li').first().getByRole('link').click();
  await walkToOneMinute(page);
  await expect(page.getByRole('timer')).toBeVisible();
  await page.getByRole('button', { name: 'Complete case' }).click();
  await expect(page.getByRole('heading', { name: 'CRM case room' })).toBeVisible();
  await expect(page.getByText('Completed ✓')).toBeVisible();
});

test('progress is kept across a reload (AC-BB-6)', async ({ page }) => {
  await page.goto('./#/blackbox');
  await page.locator('.bb-list > li').first().getByRole('link').click();
  // Cases are sorted by year; step on until the first decision of the first case.
  for (let guard = 0; guard < 6; guard += 1) {
    if (await page.getByRole('heading', { name: 'What would you do?' }).isVisible()) break;
    await page.getByRole('button', { name: 'Next', exact: true }).click();
  }
  await expect(page.getByRole('heading', { name: 'What would you do?' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'What would you do?' })).toBeVisible();
});

test('findings link to the official report in a new tab (AC-BB-2)', async ({ page }) => {
  await page.goto('./#/blackbox');
  await page.locator('.bb-list > li').first().getByRole('link').click();
  for (let guard = 0; guard < 40; guard += 1) {
    if (await page.getByRole('heading', { name: 'Findings' }).isVisible()) break;
    if (await page.getByRole('heading', { name: 'What would you do?' }).isVisible()) {
      await page.locator('.brief-options button').first().click();
    }
    await page.getByRole('button', { name: 'Next', exact: true }).click();
  }
  const link = page.getByRole('link', { name: 'Official report (new tab)' });
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('href', /^https:\/\//);
});
