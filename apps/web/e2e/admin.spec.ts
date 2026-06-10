import { expect, test } from '@playwright/test';
import { DEMO_USERS, login, skipIfApiDown } from './helpers';

test.describe('Administracion', () => {
  test.beforeEach(async ({ request }) => {
    await skipIfApiDown(request);
  });

  test('admin views usuarios and opens reset password flow', async ({ page }) => {
    await login(page, DEMO_USERS.admin);
    await page.getByRole('link', { name: /Administracion/i }).click();
    await expect(page.getByRole('heading', { name: /Administracion del Sistema/i })).toBeVisible();

    await expect(page.getByRole('tab', { name: 'Usuarios' })).toBeVisible();
    const municipalRow = page.getByRole('row', { name: /municipal@sigerem\.gob\.mx/i });
    await expect(municipalRow).toBeVisible();
    const resetBtn = municipalRow.getByRole('button', { name: /Restablecer contraseña/i });
    await resetBtn.click();
    await expect(page.getByRole('heading', { name: /Restablecer la contraseña/i })).toBeVisible();
    await page.getByRole('button', { name: 'Cancelar' }).click();
  });

  test('admin opens configuracion tab', async ({ page }) => {
    await login(page, DEMO_USERS.admin);
    await page.goto('/administracion');
    await page.getByRole('tab', { name: 'Configuracion' }).click();
    await expect(page.getByRole('button', { name: /Guardar configuracion/i })).toBeVisible();
  });

  test('admin creates usuario', async ({ page }) => {
    await login(page, DEMO_USERS.admin);
    await page.goto('/administracion');

    await page.getByRole('button', { name: /Nuevo usuario/i }).click();
    const suffix = Date.now();
    await page.locator('#username').fill(`e2e_user_${suffix}`);
    await page.locator('#email').fill(`e2e_${suffix}@test.gob.mx`);
    await page.locator('#password').fill('Sigerem2024!');
    await page.getByRole('combobox', { name: /Municipio/i }).click();
    await page.getByRole('option').first().click();
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('Usuario creado')).toBeVisible({ timeout: 15_000 });
  });
});
