import { test, expect } from '@playwright/test';

test.describe('Translator E2E Tests', () => {
  test('user can translate text successfully', async ({ page }) => {
    await page.goto('/');

    const sourceText = page.locator('textarea').first();

    await sourceText.fill('Hello world');

    await page.getByRole('button', { name: 'Çevir', exact: true }).click();

    await expect(
      page.locator('textarea').nth(1)
    ).not.toHaveValue('', { timeout: 10000 });
  });

  test('user can swap source and target languages', async ({ page }) => {
    await page.goto('/');

    const sourceLanguage = page.locator('#source-lang');
    const targetLanguage = page.locator('#target-lang');

    const initialSource = await sourceLanguage.inputValue();
    const initialTarget = await targetLanguage.inputValue();

    await page.getByRole('button', {
      name: 'Kaynak ve hedef dili değiştir',
    }).click();

    await expect(sourceLanguage).toHaveValue(initialTarget);
    await expect(targetLanguage).toHaveValue(initialSource);
  });

  test('user can clear source text', async ({ page }) => {
    await page.goto('/');

    const sourceText = page.locator('textarea').first();

    await sourceText.fill('This text will be cleared');

    await page.getByRole('button', { name: 'Temizle' }).click();

    await expect(sourceText).toHaveValue('');
  });

  test('empty translation displays validation error', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Çevir', exact: true }).click();

    await expect(
      page.getByRole('alert')
    ).toContainText('Lütfen çevrilecek bir metin girin.');
  });
});