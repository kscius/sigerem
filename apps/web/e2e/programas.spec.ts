import { expect, test } from '@playwright/test';
import { DEMO_USERS, login, skipIfApiDown } from './helpers';

test.describe('Programas', () => {
  test.beforeEach(async ({ request }) => {
    await skipIfApiDown(request);
  });

  test('municipal searches and opens programa detail', async ({ page }) => {
    await login(page, DEMO_USERS.municipal);
    await page.getByRole('link', { name: /Catalogo de Programas/i }).click();
    await expect(page.getByRole('heading', { name: /Catalogo de Programas/i })).toBeVisible();

    await page.getByPlaceholder(/Buscar/i).fill('agua');
    const verBtn = page.getByRole('link', { name: /Ver detalle/i }).first();
    if (await verBtn.isVisible()) {
      await verBtn.click();
      await expect(page.getByRole('navigation', { name: 'breadcrumb' })).toBeVisible();
    }
  });

  test('admin creates and edits programa', async ({ page }) => {
    await login(page, DEMO_USERS.admin);
    await page.goto('/programas');

    const programaNombre = `E2E Programa ${Date.now()}`;
    await page.getByRole('button', { name: /Nuevo programa/i }).click();
    await page.locator('#nombre').fill(programaNombre);
    await page.locator('#descripcion').fill('Programa de prueba creado por e2e con descripcion suficiente.');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('Programa creado')).toBeVisible({ timeout: 15_000 });

    const editBtn = page.getByRole('button', { name: new RegExp(`Editar ${programaNombre}`) });
    await editBtn.click();
    await page.locator('#nombre').fill('E2E Programa Editado');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('Programa actualizado')).toBeVisible({ timeout: 15_000 });
  });
});
