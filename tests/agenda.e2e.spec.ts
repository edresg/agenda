import { test, expect } from '@playwright/test';

// Utilidad para generar datos únicos por prueba
function uid() {
  return Math.random().toString(36).slice(2, 8);
}

test.describe('Agenda - flujo CRUD desde UI', () => {
  test('crear, listar, buscar, editar y eliminar', async ({ page, baseURL }) => {
    // Evitar dependencias de dialogs en modo headless
    await page.addInitScript(() => {
      // @ts-ignore
      window.alert = () => {};
      // @ts-ignore
      window.confirm = () => true;
    });

    const suffix = uid();
    const nombre = `Contacto ${suffix}`;
    const nombreEditado = `${nombre} Editado`;

    // 1) Ir a la lista
    await page.goto(baseURL || '/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1')).toContainText('Agenda de Contactos', { timeout: 10000 });
    await expect(page.locator('table')).toBeVisible();

    // 2) Abrir formulario para crear
    await page.getByRole('link', { name: 'Agregar contacto' }).click();
    await expect(page.locator('h1')).toContainText('Nuevo contacto');

    // 3) Completar y guardar
    await page.fill('#nombre', nombre);
    await page.fill('#telefono', '+502 5555-0000');
    await page.fill('#correo', `e2e_${suffix}@example.com`);

    await Promise.all([
      page.waitForURL('**/'),
      page.getByRole('button', { name: 'Guardar' }).click(),
    ]);
    await page.waitForLoadState('networkidle');
    await page.waitForLoadState('networkidle');

    // Debe regresar a la lista
    await expect(page.locator('h1')).toContainText('Agenda de Contactos', { timeout: 10000 });
    await expect(page.locator('table')).toBeVisible();

    // 4) Buscar por nombre
    await page.fill('#search', nombre);
    await page.getByRole('button', { name: 'Buscar' }).click();

    // Verificar que aparece en tabla
    await expect(page.locator('tbody tr')).toHaveCount(1);
    const row = page.locator('tbody tr').first();
    await expect(row.locator('td').nth(0)).toContainText(nombre);

    // 5) Editar
    await row.getByRole('link', { name: 'Editar' }).click();
    await expect(page.locator('h1')).toContainText('Editar contacto');

    await page.fill('#nombre', nombreEditado);
    await Promise.all([
      page.waitForURL('**/'),
      page.getByRole('button', { name: 'Guardar' }).click(),
    ]);

    // 6) Confirmar edición en lista
    await page.fill('#search', nombreEditado);
    await page.getByRole('button', { name: 'Buscar' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.locator('tbody tr td').first()).toContainText(nombreEditado);

    // 7) Eliminar
    await page.getByRole('button', { name: 'Eliminar' }).click();
    // tras eliminar, se recarga la lista; esperamos a que la tabla se actualice
    await page.waitForLoadState('networkidle');

    // 8) Verificar tabla vacía tras limpiar búsqueda
    await page.getByRole('button', { name: 'Limpiar' }).click();
    // No podemos asumir tabla vacía siempre, pero como mínimo no debe aparecer el nombre editado
    await expect(page.locator('tbody')).not.toContainText(nombreEditado);
  });
});
