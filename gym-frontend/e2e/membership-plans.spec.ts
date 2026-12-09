import { expect, test } from '@playwright/test'

test.describe('Flujo E2E - Gestión de Planes de Membresía', () => {
  test('permite iniciar sesión como admin, crear un plan, verificar su persistencia y eliminarlo', async ({
    page,
  }) => {
    const uniquePlanName = `Plan E2E`

    // 1. Iniciar sesión real como Administrador
    await page.goto('/')
    await page.getByLabel('Correo electrónico').fill('admin@gym.com')
    await page.getByLabel('Contraseña').fill('admin1234')
    await page.getByRole('button', { name: 'Ingresar' }).click()

    // Verificar redirección al panel administrativo
    await expect(page).toHaveURL(/\/administrativo\/menu/)

    // 2. Navegar a la sección de Planes desde el menú lateral
    await page.getByRole('link', { name: 'Planes' }).click()
    await expect(page).toHaveURL(/\/administrativo\/planes/)
    await expect(
      page.getByRole('heading', { name: 'Listado de Planes' }),
    ).toBeVisible()

    // 3. Abrir el modal y dar de alta un nuevo plan
    await page.getByRole('button', { name: 'Nuevo Plan' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()

    await page.getByLabel('Nombre').fill(uniquePlanName)
    await page.getByLabel('Precio ($)').fill('35000')
    await page.getByLabel('Duración (días)').fill('30')
    await page
      .getByLabel('Descripción')
      .fill('Plan creado automáticamente por test End-to-End')

    await page.getByRole('button', { name: 'Crear plan' }).click()

    // Verificar que el plan aparece en la tabla
    const createdRow = page.getByRole('row', {
      name: new RegExp(uniquePlanName),
    })
    await expect(createdRow).toBeVisible()
    await expect(createdRow).toContainText('30 días')

    // 4. Recargar la página para comprobar que realmente se guardó en MySQL
    await page.reload()
    await expect(createdRow).toBeVisible()

    // 5. Eliminar el plan creado para dejar la base de datos limpia
    await createdRow.getByTitle('Eliminar').click()
    await page.getByRole('button', { name: 'Sí, eliminar' }).click()

    await expect(createdRow).toHaveCount(0)
  })
})