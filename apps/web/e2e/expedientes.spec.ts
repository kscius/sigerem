import { expect, test } from '@playwright/test';
import { DEMO_USERS, login, skipIfApiDown } from './helpers';

test.describe('Expedientes', () => {
  test.beforeEach(async ({ request }) => {
    await skipIfApiDown(request);
  });

  test('municipal views list and expediente detail', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await page.getByRole('link', { name: /Expedientes Digitales/i }).click();
    await expect(page.getByRole('heading', { name: /Expedientes Digitales/i })).toBeVisible();

    const verLink = page.getByRole('link', { name: 'Ver' }).first();
    if (!(await verLink.isVisible())) {
      test.skip(true, 'No hay expedientes en seed para el usuario municipal');
    }

    await verLink.click();
    await expect(page.getByRole('navigation', { name: 'breadcrumb' })).toBeVisible();
    await expect(page.locator('h2.font-mono').first()).toBeVisible();
  });

  test('municipal creates expediente and changes status', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await page.goto('/expedientes');
    await expect(page.getByRole('table')).toBeVisible({ timeout: 15_000 });

    await page.getByRole('button', { name: /Nuevo expediente/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 10_000 });
    await page.getByRole('combobox', { name: /Programa/i }).click();
    // Evitar programa ya vinculado a expediente del municipio Puebla en seed/e2e previos
    await page.getByRole('option', { name: /Caminos y Vialidades/i }).click();
    await page.getByRole('button', { name: /Crear expediente/i }).click();
    await expect(page.getByText('Expediente creado')).toBeVisible({ timeout: 15_000 });

    await page.getByRole('link', { name: 'Ver' }).first().click();
    const listoBtn = page.getByRole('button', { name: /Marcar listo para envio/i });
    if (await listoBtn.isVisible()) {
      await listoBtn.click();
      await expect(page.getByText(/Estatus actualizado/i)).toBeVisible({ timeout: 15_000 });
    }
  });
});
