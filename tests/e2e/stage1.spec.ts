import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

test.use({ locale: 'en-US' });

const scratch = process.env['TMPDIR'] ?? '/tmp';

test('app opens offline after first visit (A1-12)', async ({ page, context }) => {
  await page.goto('./#/');
  await expect(page.getByRole('heading', { level: 1, name: 'PilotPrep' })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.goto('./#/deck');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Flight Deck' })).toBeVisible();
  await expect(page.locator('.app-nav')).toBeVisible();
  await context.setOffline(false);
});

test('backup → clear → restore keeps the interview date (A1-12)', async ({ page }) => {
  await page.goto('./#/deck');
  await page.getByLabel('Interview date').fill('2027-06-01');
  await expect(page.getByLabel('Interview date')).toHaveValue('2027-06-01');
  // Wait for the debounced save (300 ms) to hit localStorage.
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('pilotprep:v1') ?? ''))
    .toContain('2027-06-01');

  await page.goto('./#/settings');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download backup' }).click(),
  ]);
  const file = join(scratch, 'pilotprep-test-backup.json');
  await download.saveAs(file);
  // Let the debounced save of lastBackupAt land before clearing storage.
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('pilotprep:v1') ?? ''))
    .toContain('lastBackupAt');

  await page.evaluate(() => {
    localStorage.clear();
  });
  await page.reload();
  await page.goto('./#/deck');
  await expect(page.getByLabel('Interview date')).toHaveValue('');

  await page.goto('./#/settings');
  await page.locator('#backup-file').setInputFiles(file);
  await expect(page.getByText('Backup preview')).toBeVisible();
  await page.getByRole('button', { name: 'Restore (replaces current data)' }).click();
  await expect(page.getByText('Backup restored.')).toBeVisible();

  await page.goto('./#/deck');
  await expect(page.getByLabel('Interview date')).toHaveValue('2027-06-01');
});

test('invalid backup is rejected and does not corrupt data (A1-12)', async ({ page }) => {
  await page.goto('./#/deck');
  await page.getByLabel('Interview date').fill('2027-07-01');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('pilotprep:v1') ?? ''))
    .toContain('2027-07-01');

  const bad = join(scratch, 'pilotprep-bad-backup.json');
  writeFileSync(
    bad,
    JSON.stringify({
      format: 'pilotprep-backup',
      backupVersion: 1,
      exportedAt: '2026-12-17',
      data: { schemaVersion: 1 },
    }),
  );
  await page.goto('./#/settings');
  await page.locator('#backup-file').setInputFiles(bad);
  await expect(page.getByRole('alert')).toContainText('nothing was changed');

  await page.goto('./#/deck');
  await expect(page.getByLabel('Interview date')).toHaveValue('2027-07-01');
});

test('reset needs two confirmations (A1-11)', async ({ page }) => {
  await page.goto('./#/settings');
  await page.getByRole('button', { name: 'Reset data…' }).click();
  await expect(page.getByText('All progress will be deleted. Are you sure?')).toBeVisible();
  await page.getByRole('button', { name: 'Yes, delete' }).click();
  await expect(page.getByText('Final confirmation: this cannot be undone.')).toBeVisible();
});
