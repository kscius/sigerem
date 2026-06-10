import { expect, test } from '@playwright/test';
import { DEMO_USERS, login, skipIfApiDown } from './helpers';

test.describe('Buscador inteligente', () => {
  test.beforeEach(async ({ request }) => {
    await skipIfApiDown(request);
  });

  test('municipal searches and sees results', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await page.getByRole('link', { name: /Buscador Inteligente/i }).click();
    await expect(page.getByRole('heading', { name: /Buscador Inteligente/i })).toBeVisible();

    await page.locator('#buscador-texto').fill('necesitamos pavimentar calles del centro');
    await page.getByRole('button', { name: /Buscar programas compatibles/i }).click();
    await expect(page.getByRole('link', { name: /Ver programa/i }).first()).toBeVisible({ timeout: 15_000 });
  });
});
