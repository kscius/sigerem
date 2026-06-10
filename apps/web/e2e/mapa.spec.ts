import { expect, test } from '@playwright/test';
import { DEMO_USERS, login, skipIfApiDown } from './helpers';

test.describe('Mapa territorial', () => {
  test.beforeEach(async ({ request }) => {
    await skipIfApiDown(request);
  });

  test('municipal loads map with markers', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await page.getByRole('link', { name: /Mapa Territorial/i }).click();
    await expect(page.getByRole('heading', { name: /Mapa Territorial/i })).toBeVisible();
    await expect(page.locator('.leaflet-container')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('.leaflet-interactive').first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByLabel('Mostrar corredores prioritarios')).toBeVisible();
  });
});
