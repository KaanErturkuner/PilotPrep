import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'en-US' });

async function finishQuickRound(page: Page) {
  for (let i = 1; i <= 5; i += 1) {
    await expect(page.getByText(`Question ${String(i)} of 5`)).toBeVisible();
    await page.getByRole('button', { name: 'Finished' }).click();
    await page.getByRole('checkbox').first().check();
    await expect(page.getByText(/Suggested score: \d/)).toBeVisible();
    await page
      .getByRole('button', { name: i === 5 ? 'Finish the round' : 'Next question' })
      .click();
  }
}

test('quick round: 5 questions, 90 s timer, report (AC-CR-4, AC-CR-7, AC-CR-8)', async ({
  page,
}) => {
  await page.goto('./#/checkride');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByText('Question 1 of 5')).toBeVisible();
  await expect(page.getByText(/Time left: (89|90) s/)).toBeVisible();
  await finishQuickRound(page);
  await expect(page.getByRole('heading', { name: 'Round report' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Weakest 3 questions' })).toBeVisible();
});

test('round survives a page reload (AC-CR-10)', async ({ page }) => {
  await page.goto('./#/checkride');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByText('Question 1 of 5')).toBeVisible();
  const url = page.url();
  await page.getByRole('button', { name: 'Finished' }).click();
  await page.getByRole('checkbox').first().check();
  await page.getByRole('button', { name: 'Next question' }).click();
  await expect(page.getByText('Question 2 of 5')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Question 2 of 5')).toBeVisible();
  expect(page.url()).toBe(url);
});

test('denied microphone keeps the written flow (AC-CR-3)', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: () =>
          Promise.reject(new DOMException('Permission denied', 'NotAllowedError')),
      },
    });
  });
  await page.goto('./#/checkride');
  await page.getByRole('button', { name: 'Start' }).click();
  await page.getByRole('button', { name: 'Start voice recording' }).click();
  await expect(page.getByText('Microphone permission was not given')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Finished' })).toBeVisible();
});

test('weak-topic round asks for a round first (AC-CR-6)', async ({ page }) => {
  await page.goto('./#/checkride');
  await page.getByRole('radio', { name: 'Weak-topic round' }).check();
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByText('Do a round first')).toBeVisible();
});

test('story bank: add and delete a story (AC-CR-9)', async ({ page }) => {
  await page.goto('./#/checkride/stories');
  await page.getByLabel('Title').fill('Night diversion');
  await page.getByLabel('Leadership').check();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Night diversion')).toBeVisible();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('No stories yet.')).toBeVisible();
});

test('report: add a weak question to the review list (AC-CR-8)', async ({ page }) => {
  await page.goto('./#/checkride');
  await page.getByRole('button', { name: 'Start' }).click();
  await finishQuickRound(page);
  await page.getByRole('button', { name: 'Add to review list' }).first().click();
  await expect(page.getByRole('button', { name: 'On the review list' }).first()).toBeVisible();
});
