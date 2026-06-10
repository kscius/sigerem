import { expect, test } from '@playwright/test';
import { DEMO_USERS, login, skipIfApiDown } from './helpers';

test.describe('RBAC', () => {
  test.beforeEach(async ({ request }) => {
    await skipIfApiDown(request);
  });

  test('municipal cannot open administracion', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await page.goto('/administracion');
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10_000 });
  });

  test('municipal cannot open seguimiento estatal', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await page.goto('/seguimiento');
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 10_000 });
  });

  test('estatal can open seguimiento', async ({ page }) => {
    await login(page, DEMO_USERS.estatal);
    await page.getByRole('link', { name: /Seguimiento Estatal/i }).click();
    await expect(page).toHaveURL(/\/seguimiento/, { timeout: 10_000 });
  });

  test('municipal can open asistente', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await page.getByRole('link', { name: /Asistente Virtual/i }).click();
    await expect(page).toHaveURL(/\/asistente/, { timeout: 10_000 });
  });
});
