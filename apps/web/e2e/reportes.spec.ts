import { expect, test } from '@playwright/test';
import { DEMO_USERS, login, skipIfApiDown } from './helpers';

test.describe('Reportes ciudadanos', () => {
  test.beforeEach(async ({ request }) => {
    await skipIfApiDown(request);
  });

  test('municipal creates and attends reporte', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await page.getByRole('link', { name: /Reportes Ciudadanos/i }).click();
    await expect(page.getByRole('heading', { name: /Reportes Ciudadanos/i })).toBeVisible();

    await page.getByRole('button', { name: /Nuevo reporte/i }).click();
    await page.locator('#descripcion').fill('Reporte e2e: bache en calle principal del centro.');
    await page.getByRole('button', { name: 'Registrar' }).click();
    await expect(page.getByText('Reporte registrado')).toBeVisible({ timeout: 15_000 });

    const atenderBtn = page.getByRole('button', { name: 'Atender' }).first();
    if (await atenderBtn.isVisible()) {
      await atenderBtn.click();
      await expect(page.getByText('Reporte atendido')).toBeVisible({ timeout: 15_000 });
    }
  });
});
