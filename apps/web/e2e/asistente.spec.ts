import { expect, test } from '@playwright/test';
import { DEMO_USERS, login, skipIfApiDown } from './helpers';

test.describe('Asistente virtual', () => {
  test.beforeEach(async ({ request }) => {
    await skipIfApiDown(request);
  });

  test('municipal sends chat message', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await page.getByRole('link', { name: /Asistente Virtual/i }).click();
    await expect(page.getByRole('heading', { name: /Asistente Virtual/i })).toBeVisible();

    const input = page.getByLabel(/Mensaje para el asistente/i);
    await input.fill('Como registro una necesidad municipal?');
    await page.getByRole('button', { name: /Enviar mensaje/i }).click();
    await expect(page.getByText('Como registro una necesidad municipal?')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('.bg-muted').filter({ hasText: /necesidad|programa|registr/i }).first()).toBeVisible({
      timeout: 15_000,
    });
  });
});
