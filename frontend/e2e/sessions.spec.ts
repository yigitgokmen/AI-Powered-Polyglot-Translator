
import { test, expect } from '@playwright/test';

test.describe('Sessions E2E Tests', () => {
  test('user can create a conversation session', async ({ page }) => {
    await page.goto('/');

    const username = `sessionuser${Date.now()}`;

    await page.getByRole('button', { name: 'Kayıt Ol', exact: true }).click();

    await page.locator('#auth-username').fill(username);
    await page.locator('#auth-email').fill(`${username}@example.com`);
    await page.locator('#auth-password').fill('Test123456!');

    await page.getByRole('button', {
      name: 'Kayıt Ol ve Giriş Yap',
      exact: true,
    }).click();

    await expect(
      page.getByRole('button', { name: 'Çıkış', exact: true })
    ).toBeVisible();

    await page.getByRole('button', {
      name: 'Oturum Başlat',
      exact: true,
    }).first().click();

    await expect(page.getByText(/Oturum #\d+/).first()).toBeVisible();
  });

  test('user can send a message in a conversation session', async ({ page }) => {
    await page.goto('/');

    const username = `messageuser${Date.now()}`;

    await page.getByRole('button', { name: 'Kayıt Ol', exact: true }).click();

    await page.locator('#auth-username').fill(username);
    await page.locator('#auth-email').fill(`${username}@example.com`);
    await page.locator('#auth-password').fill('Test123456!');

    await page.getByRole('button', {
      name: 'Kayıt Ol ve Giriş Yap',
      exact: true,
    }).click();

    await page.getByRole('button', {
      name: 'Oturum Başlat',
      exact: true,
    }).first().click();

    const messageInput = page.getByPlaceholder(
      'Mesajınızı yazın (örn. I goes to the cafe)...'
    );

    await expect(messageInput).toBeVisible();

    await messageInput.fill('Hello, I would like to practice English.');
    await messageInput.press('Enter');

    await expect(
      page.getByText('Hello, I would like to practice English.', {
        exact: true,
      })
    ).toBeVisible();

    await expect(page.getByText('AI Tutor').first()).toBeVisible({
      timeout: 20000,
    });
  });

  test('user can view conversation session history', async ({ page }) => {
    await page.goto('/');

    const username = `historyuser${Date.now()}`;

    await page.getByRole('button', { name: 'Kayıt Ol', exact: true }).click();

    await page.locator('#auth-username').fill(username);
    await page.locator('#auth-email').fill(`${username}@example.com`);
    await page.locator('#auth-password').fill('Test123456!');

    await page.getByRole('button', {
      name: 'Kayıt Ol ve Giriş Yap',
      exact: true,
    }).click();

    await page.getByRole('button', {
      name: 'Oturum Başlat',
      exact: true,
    }).first().click();

    const messageInput = page.getByPlaceholder(
      'Mesajınızı yazın (örn. I goes to the cafe)...'
    );

    await expect(messageInput).toBeVisible();

    const testMessage = 'This is my conversation history test.';

    await messageInput.fill(testMessage);
    await messageInput.press('Enter');

    await expect(
      page.getByText(testMessage, { exact: true })
    ).toBeVisible();

    await page.reload();

    const sessionButton = page.getByRole('button', {
      name: /#\d+ · Ordering at a Cafe/,
    });

    await expect(sessionButton).toBeVisible();
    await sessionButton.click();

    await expect(
      page.getByText(testMessage, { exact: true })
    ).toBeVisible();
  });

  test('user cannot access another users session', async ({ request }) => {
    const firstUsername = `owner${Date.now()}`;
    const secondUsername = `other${Date.now()}`;

    const firstRegistration = await request.post(
      'http://localhost:4499/api/v1/auth/register',
      {
        data: {
          username: firstUsername,
          email: `${firstUsername}@example.com`,
          password: 'Test123456!',
        },
      }
    );

    expect(firstRegistration.status()).toBe(201);

    const firstData = await firstRegistration.json();

    const sessionResponse = await request.post(
      'http://localhost:4499/api/v1/sessions',
      {
        headers: {
          Authorization: `Bearer ${firstData.token}`,
        },
        data: {
          topicId: 1,
          languageCode: 'en',
        },
      }
    );

    expect(sessionResponse.status()).toBe(201);

    const sessionData = await sessionResponse.json();
    const sessionId = sessionData.session.sessionId;

    const secondRegistration = await request.post(
      'http://localhost:4499/api/v1/auth/register',
      {
        data: {
          username: secondUsername,
          email: `${secondUsername}@example.com`,
          password: 'Test123456!',
        },
      }
    );

    expect(secondRegistration.status()).toBe(201);

    const secondData = await secondRegistration.json();

    const accessResponse = await request.get(
      `http://localhost:4499/api/v1/sessions/${sessionId}`,
      {
        headers: {
          Authorization: `Bearer ${secondData.token}`,
        },
      }
    );

    expect(accessResponse.status()).toBe(403);
  });
});
