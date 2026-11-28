import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?demo');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('plans an appliance and offers a calendar reminder', async ({ page }) => {
  await page.getByRole('button', { name: /E-Auto|Electric car/ }).click();
  await expect(page.getByTestId('best-window')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Kalender|calendar/ }).click();
  expect((await download).suggestedFilename()).toBe('stromzeit-car.ics');
});

test('switches language and remembers it', async ({ page }) => {
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.getByText('Price right now', { exact: false })).toBeVisible();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('has no detectable accessibility violations', async ({ page }) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});

test('fits the screen without horizontal page scroll', async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
