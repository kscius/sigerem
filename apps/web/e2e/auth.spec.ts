import { expect, test } from '@playwright/test';
import { DEMO_USERS, login, skipIfApiDown } from './helpers';

test.describe('Auth', () => {
  test.beforeEach(async ({ request }) => {
    await skipIfApiDown(request);
  });

  test('login municipal reaches dashboard', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await expect(page.getByRole('link', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Catalogo de Programas/i })).toBeVisible();
  });

  test('login estatal sees seguimiento estatal', async ({ page }) => {
    await login(page, DEMO_USERS.estatal);
    await expect(page.getByRole('link', { name: /Seguimiento Estatal/i })).toBeVisible();
  });

  test('login admin sees administracion', async ({ page }) => {
    await login(page, DEMO_USERS.admin);
    await expect(page.getByRole('link', { name: /Administracion/i })).toBeVisible();
  });
});
