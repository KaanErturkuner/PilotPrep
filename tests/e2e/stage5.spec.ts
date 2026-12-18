import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'en-US' });

/** Answers the 3 mini-test questions by picking the first option, or typing 0 for calc items. */
async function finishMiniTest(page: Page) {
  for (let i = 1; i <= 3; i += 1) {
    await expect(page.getByText(`Question ${String(i)} of 3`)).toBeVisible();
    const calc = page.getByRole('textbox', { name: /Your answer/ });
    if (await calc.isVisible()) {
      await calc.fill('0');
    } else {
      await page.locator('.brief-options button').first().click();
    }
    await page.getByRole('button', { name: 'Check' }).click();
    await page.getByRole('button', { name: i === 3 ? 'Finish' : 'Next' }).click();
  }
}

test('today card is the first home content and survives a reload (AC-DB-1, AC-DB-2)', async ({
  page,
}) => {
  await page.goto('./#/');
  const title = page.locator('.brief h2');
  await expect(title).toBeVisible();
  const first = await title.textContent();
  await page.reload();
  await expect(page.locator('.brief h2')).toHaveText(first ?? '');
});

test('learned mark, mini test and result (AC-DB-5, AC-DB-6)', async ({ page }) => {
  await page.goto('./#/');
  await page.getByRole('button', { name: 'I learned this' }).click();
  await expect(page.getByRole('button', { name: 'Learned ✓' })).toBeVisible();
  await expect(page.getByText(/Current streak|streak/i).first()).toBeVisible();

  await page.goto('./#/brief');
  await finishMiniTest(page);
  await expect(page.getByText(/Result: \d \/ 3/)).toBeVisible();
  await expect(
    page.getByText(/questions were added to the RFW review list|All answers correct/),
  ).toBeVisible();
});

test('archive lists today’s card (07 §4)', async ({ page }) => {
  await page.goto('./#/');
  await expect(page.locator('.brief h2')).toBeVisible();
  await page.goto('./#/brief/archive');
  await expect(page.getByRole('heading', { name: 'Archive' })).toBeVisible();
  await expect(page.locator('.brief-archive > li')).toHaveCount(1);
});
