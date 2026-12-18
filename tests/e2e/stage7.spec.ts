import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ locale: 'en-US' });

test('empty Flight Deck shows the empty state (AC-FD-8)', async ({ page }) => {
  await page.goto('./#/deck');
  await expect(page.getByText('Start a session to get a score.')).toBeVisible();
});

test("home shows today's plan and marks the brief done after learning (09 §5)", async ({
  page,
}) => {
  await page.goto('./#/');
  await expect(page.getByRole('heading', { name: "Today's plan" })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Daily brief card' })).toBeVisible();
  await page.getByRole('button', { name: 'I learned this' }).click();
  await expect(page.getByText('done ✓')).toBeVisible();
});

test('main screens have no serious or critical WCAG A/AA violations (A7-04, automated part)', async ({
  page,
}) => {
  for (const route of [
    './#/',
    './#/brief',
    './#/checkride',
    './#/blackbox',
    './#/deck',
    './#/settings',
  ]) {
    await page.goto(route);
    await expect(page.locator('main')).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    const blocking = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    );
    expect(
      blocking.map((v) => `${v.id}: ${String(v.nodes.length)} node(s)`),
      route,
    ).toEqual([]);
  }
});
