import { expect, test } from '@playwright/test';

const ROUTES = [
  '#/',
  '#/brief',
  '#/brief/archive',
  '#/checkride',
  '#/checkride/stories',
  '#/rfw',
  '#/blackbox',
  '#/deck',
  '#/settings',
];

test.describe('shell @smoke', () => {
  for (const route of ROUTES) {
    test(`route ${route} opens without a 404 page`, async ({ page }) => {
      await page.goto(`./${route}`);
      await expect(page.locator('.app-nav')).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('PilotPrep');
    });
  }

  test('unknown route redirects to home with a notice', async ({ page }) => {
    await page.goto('./#/does-not-exist');
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.getByRole('status')).toBeVisible();
  });

  test.describe('English browser', () => {
    test.use({ locale: 'en-US' });
    test('language switch changes the nav labels to Turkish', async ({ page }) => {
      await page.goto('./#/');
      await expect(page.locator('.app-nav')).toContainText('Home');
      await page.getByRole('button', { name: 'Türkçe' }).click();
      await expect(page.locator('.app-nav')).toContainText('Ana sayfa');
    });
  });
});
