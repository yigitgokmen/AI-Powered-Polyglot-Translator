
import { test, expect } from '@playwright/test';

test.describe('Authentication E2E Tests', () => {
  test('user can register successfully', async ({ page }) => {
    await page.goto('/');

    const username = `e2euser${Date.now()}`;
    const email = `${username}@example.com`;

    await page.getByRole('button', { name: 'Kayıt Ol', exact: true }).click();

    await page.locator('#auth-username').fill(username);
    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill('Test123456!');

    await page.getByRole('button', {
      name: 'Kayıt Ol ve Giriş Yap',
      exact: true,
    }).click();

    await expect(
      page.getByRole('button', { name: 'Çıkış', exact: true })
    ).toBeVisible();
  });

  test('user can log out successfully', async ({ page }) => {
    await page.goto('/');

    const username = `logoutuser${Date.now()}`;
    const email = `${username}@example.com`;

    await page.getByRole('button', { name: 'Kayıt Ol', exact: true }).click();

    await page.locator('#auth-username').fill(username);
    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill('Test123456!');

    await page.getByRole('button', {
      name: 'Kayıt Ol ve Giriş Yap',
      exact: true,
    }).click();

    await expect(
      page.getByRole('button', { name: 'Çıkış', exact: true })
    ).toBeVisible();

    await page.getByRole('button', { name: 'Çıkış', exact: true }).click();

    await expect(
      page.getByRole('button', { name: 'Giriş Yap', exact: true })
    ).toBeVisible();
  });

  test('registration form validates required fields', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Kayıt Ol', exact: true }).click();

    await page.getByRole('button', {
      name: 'Kayıt Ol ve Giriş Yap',
      exact: true,
    }).click();

    await expect(page.locator('#auth-username')).toBeVisible();
    await expect(page.locator('#auth-email')).toBeVisible();
    await expect(page.locator('#auth-password')).toBeVisible();
  });

  test('existing user can log in successfully', async ({ page }) => {
    await page.goto('/');

    const username = `loginuser${Date.now()}`;
    const email = `${username}@example.com`;
    const password = 'Test123456!';

    // Register a new user
    await page.getByRole('button', { name: 'Kayıt Ol', exact: true }).click();

    await page.locator('#auth-username').fill(username);
    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill(password);

    await page.getByRole('button', {
      name: 'Kayıt Ol ve Giriş Yap',
      exact: true,
    }).click();

    await expect(
      page.getByRole('button', { name: 'Çıkış', exact: true })
    ).toBeVisible();

    // Log out
    await page.getByRole('button', { name: 'Çıkış', exact: true }).click();

    // Log in with the existing account
    await page.getByRole('button', { name: 'Giriş Yap', exact: true }).click();

    await page.locator('#auth-email').fill(email);
    await page.locator('#auth-password').fill(password);

    // Click only the login button inside the form
    await page.locator('form').getByRole('button', {
      name: 'Giriş Yap',
      exact: true,
    }).click();

    await expect(
      page.getByRole('button', { name: 'Çıkış', exact: true })
    ).toBeVisible();
  });
});
