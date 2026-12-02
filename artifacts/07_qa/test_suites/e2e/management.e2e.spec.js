// P07.1 (iteration 2) — Browser tests of the iteration-2 management screens: pets (US-004 to US-007),
// cancelling and rescheduling (US-022, US-025, US-026, AC-056), catalog maintenance (US-011, US-012,
// US-015) and search by provider name (AC-038 as amended, AC-040). Real API and database; each test
// creates its own accounts. Expected texts come from UX_SPEC_V3 / UX_SPEC_V4 and REQUIREMENTS_V4.
// Test ids: TEST-E2E-0nn.
import { expect, test } from '@playwright/test';
import { api, book, providerIdOf, publishProduct, publishService, signUpOwner, signUpProvider, tomorrowAt } from './qa-helpers.js';

async function ownerAndProvider(browser, page, { serviceName = `Servicio ${Date.now()}`, type = 'clinic' } = {}) {
  const providerContext = await browser.newContext();
  const provider = await signUpProvider(providerContext, { type, name: `Proveedor ${Date.now()}` });
  const service = await publishService(providerContext, { name: serviceName, ...(type === 'clinic' ? { modality: 'clinic' } : {}) });
  const owner = await signUpOwner(page.context());
  return { providerContext, provider, service, owner };
}

test.describe('US-004 to US-007 Mis mascotas', () => {
  test('TEST-E2E-001 AC-014 AC-015 AC-016 AC-019: add (with a missing age indicated), view and edit pets', async ({ page }) => {
    await signUpOwner(page.context());
    await page.goto('/owner/pets');
    await expect(page.getByRole('heading', { name: 'Mis mascotas', level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Firulais' })).toBeVisible();

    await page.getByRole('button', { name: 'Agregar mascota' }).first().click();
    const dialog = page.locator('dialog.pet-edit-dialog');
    await dialog.getByLabel('Nombre').fill('Misha');
    await dialog.getByLabel('Gato').check({ force: true });
    await dialog.getByLabel('Raza', { exact: true }).fill('Siamés');
    await dialog.getByRole('button', { name: 'Agregar mascota' }).click();
    // AC-015: the empty age is indicated and nothing is added (the iteration-2 fix of F-01 saved it as 0).
    await expect(dialog.locator('#pet-age')).toHaveAttribute('aria-invalid', 'true');
    expect((await api(page.context(), 'GET', '/api/owner/pets')).body.pets.map((p) => p.name)).toEqual(['Firulais']);

    await dialog.getByLabel('Edad en años').fill('0');
    await dialog.getByLabel('Peso en kg (opcional)').fill('3.5');
    await dialog.getByRole('button', { name: 'Agregar mascota' }).click();
    const card = page.locator('.pet-card').filter({ hasText: 'Misha' });
    await expect(card).toBeVisible();
    await expect(card).toContainText('Gato');
    await expect(card).toContainText('Siamés');
    await expect(card).toContainText('3.5 kg');

    await card.getByRole('button', { name: 'Editar' }).click();
    await dialog.getByLabel('Nombre').fill('Misha Luna');
    await dialog.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(page.locator('.pet-card').filter({ hasText: 'Misha Luna' })).toBeVisible();
    await page.reload();
    await expect(page.locator('.pet-card').filter({ hasText: 'Misha Luna' })).toBeVisible();
  });

  test('TEST-E2E-002 AC-021 AC-017 AC-079: removing asks for confirmation, cancels upcoming appointments, and the empty state is shown', async ({ browser, page }) => {
    const { service, owner, providerContext } = await ownerAndProvider(browser, page, { serviceName: 'Control mascotas QA' });
    await book(page.context(), { serviceId: service.id, petId: owner.petId, startsAt: tomorrowAt(10) });
    await page.goto('/owner/pets');
    let asked = '';
    page.once('dialog', (dialog) => { asked = dialog.message(); void dialog.dismiss(); });
    await page.locator('.pet-card').filter({ hasText: 'Firulais' }).getByRole('button', { name: 'Retirar' }).click();
    expect(asked).toContain('Firulais');
    await expect(page.locator('.pet-card').filter({ hasText: 'Firulais' })).toBeVisible(); // dismissed: kept

    page.once('dialog', (dialog) => void dialog.accept());
    await page.locator('.pet-card').filter({ hasText: 'Firulais' }).getByRole('button', { name: 'Retirar' }).click();
    await expect(page.getByRole('heading', { name: 'No tienes mascotas registradas' })).toBeVisible();

    await page.goto('/owner/appointments');
    await expect(page.locator('.appointment-card').filter({ hasText: 'Control mascotas QA' })).toContainText('Cancelada');
    const providerView = (await api(providerContext, 'GET', '/api/provider/appointments')).body.appointments;
    expect(providerView[0].status).toBe('cancelled');
    await providerContext.close();
  });
});

test.describe('US-022, US-025, US-026 cancel and reschedule from the appointment screens', () => {
  test('TEST-E2E-010 AC-057 AC-088: the owner cancels after confirming; both see it as cancelled', async ({ browser, page }) => {
    const { service, owner, providerContext } = await ownerAndProvider(browser, page, { serviceName: 'Cancelación dueño QA' });
    await book(page.context(), { serviceId: service.id, petId: owner.petId, startsAt: tomorrowAt(11) });
    await page.goto('/owner/appointments');
    const card = page.locator('.appointment-card').filter({ hasText: 'Cancelación dueño QA' });
    await card.getByRole('button', { name: 'Cancelar cita: Cancelación dueño QA' }).click();
    const dialog = page.getByRole('dialog', { name: '¿Cancelar esta cita?' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'No, volver' }).click();
    await expect(card).toContainText('Programada');
    await card.getByRole('button', { name: 'Cancelar cita: Cancelación dueño QA' }).click();
    await page.getByRole('dialog', { name: '¿Cancelar esta cita?' }).getByRole('button', { name: 'Sí, cancelar cita' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Cita cancelada.' })).toBeVisible();
    await expect(page.locator('.appointment-card').filter({ hasText: 'Cancelación dueño QA' })).toContainText('Cancelada');
    await expect(page.getByRole('button', { name: 'Cancelar cita: Cancelación dueño QA' })).toHaveCount(0);

    const providerPage = await providerContext.newPage();
    await providerPage.goto('/provider/appointments');
    await expect(providerPage.locator('.appointment-card').filter({ hasText: 'Cancelación dueño QA' })).toContainText('Cancelada');
    await providerContext.close();
  });

  test('TEST-E2E-011 AC-065 AC-087: the provider cancels; the owner sees it as cancelled', async ({ browser, page }) => {
    const { service, owner, providerContext } = await ownerAndProvider(browser, page, { serviceName: 'Cancelación proveedor QA' });
    await book(page.context(), { serviceId: service.id, petId: owner.petId, startsAt: tomorrowAt(12) });
    const providerPage = await providerContext.newPage();
    await providerPage.goto('/provider/appointments');
    await providerPage.getByRole('button', { name: 'Cancelar cita: Cancelación proveedor QA' }).click();
    await providerPage.getByRole('dialog', { name: '¿Cancelar esta cita?' }).getByRole('button', { name: 'Sí, cancelar cita' }).click();
    await expect(providerPage.locator('.appointment-card').filter({ hasText: 'Cancelación proveedor QA' })).toContainText('Cancelada');
    await page.goto('/owner/appointments');
    await expect(page.locator('.appointment-card').filter({ hasText: 'Cancelación proveedor QA' })).toContainText('Cancelada');
    await providerContext.close();
  });

  test('TEST-E2E-012 AC-067 AC-056: the provider moves an appointment to another slot; the owner sees the new time', async ({ browser, page }) => {
    const { service, owner, providerContext } = await ownerAndProvider(browser, page, { serviceName: 'Reprogramación proveedor QA' });
    const appointment = await book(page.context(), { serviceId: service.id, petId: owner.petId, startsAt: tomorrowAt(9) });
    const target = tomorrowAt(15);
    const providerPage = await providerContext.newPage();
    await providerPage.goto(`/provider/appointments/${appointment.id}/reschedule`);
    await expect(providerPage.getByRole('heading', { name: 'Reprogramar cita', level: 1 })).toBeVisible();
    await expect(providerPage.locator('input[name="reschedule-day"]').first()).toBeAttached(); // wait for the week to load
    const day = providerPage.locator(`input[name="reschedule-day"][value="${target.slice(0, 10)}"]`);
    if (!(await day.count())) await providerPage.getByRole('button', { name: 'Semana siguiente' }).click();
    await day.check({ force: true });
    await providerPage.locator(`input[name="reschedule-slot"][value="${target}"]`).check({ force: true });
    await providerPage.getByRole('button', { name: 'Confirmar nuevo horario' }).click();
    await expect(providerPage).toHaveURL(/\/provider\/appointments$/);
    const moved = (await api(page.context(), 'GET', '/api/owner/appointments')).body.appointments.find((a) => a.id === appointment.id);
    expect(moved.startsAt).toBe(target);
    await page.goto('/owner/appointments');
    const time = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'America/Bogota' }).format(new Date(target));
    await expect(page.locator('.appointment-card').filter({ hasText: 'Reprogramación proveedor QA' })).toContainText(time);
    await providerContext.close();
  });
});

test.describe('US-011, US-012, US-015 catalog maintenance', () => {
  test('TEST-E2E-020 AC-030 AC-032 AC-037: the provider edits a service, removes it and removes a product after confirming', async ({ page }) => {
    await signUpProvider(page.context(), { name: 'Clínica Catálogo QA' });
    await publishService(page.context(), { name: 'Baño QA', modality: 'clinic' });
    await publishProduct(page.context(), { name: 'Arena QA' });
    await page.goto('/provider/catalog');
    await page.getByRole('link', { name: 'Editar: Baño QA' }).click();
    await page.getByLabel('Nombre del servicio').fill('Baño medicado QA');
    await page.getByRole('button', { name: 'Guardar cambios' }).click();
    await expect(page).toHaveURL(/\/provider\/catalog$/);
    await expect(page.getByText('Cambios guardados.')).toBeVisible();
    await expect(page.getByText('Baño medicado QA')).toBeVisible();

    await page.getByRole('button', { name: 'Eliminar: Baño medicado QA' }).click();
    const serviceDialog = page.getByRole('dialog', { name: '¿Eliminar este servicio?' });
    await expect(serviceDialog).toContainText('Sus citas próximas se cancelarán.');
    await serviceDialog.getByRole('button', { name: 'Sí, eliminar' }).click();
    await expect(page.getByText('Baño medicado QA')).toHaveCount(0);

    await page.getByRole('button', { name: 'Eliminar: Arena QA' }).click();
    await page.getByRole('dialog', { name: '¿Eliminar este producto?' }).getByRole('button', { name: 'Sí, eliminar' }).click();
    await expect(page.getByText('Arena QA')).toHaveCount(0);
    const catalog = (await api(page.context(), 'GET', '/api/provider/offerings')).body;
    expect(catalog.services.length + catalog.products.length).toBe(0);
  });
});

test.describe('US-016 search (AC-038 as amended, AC-040)', () => {
  test('TEST-E2E-030 AC-038 CR-P06-002: typing a provider name lists its offerings; the field says so', async ({ browser, page }) => {
    const providerContext = await browser.newContext();
    await signUpProvider(providerContext, { name: 'Veterinaria Arcoíris QA' });
    await publishService(providerContext, { name: 'Limpieza dental', modality: 'clinic' });
    await signUpOwner(page.context());
    await page.goto('/owner/home');
    await expect(page.getByLabel('Servicio, producto o proveedor')).toBeVisible();
    await page.getByLabel('Servicio, producto o proveedor').fill('arcoiris qa');
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    const results = page.getByRole('region', { name: 'Resultados de búsqueda' });
    await expect(results).toContainText('Limpieza dental');
    await expect(results).toContainText('Veterinaria Arcoíris QA');
    await providerContext.close();
  });

  test('TEST-E2E-031 AC-040: a search without matches says there are no results', async ({ page }) => {
    await signUpOwner(page.context());
    await page.goto('/owner/home');
    await page.getByLabel('Servicio, producto o proveedor').fill('zzz-sin-coincidencias');
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'No encontramos resultados' })).toBeVisible();
  });

  test('TEST-E2E-032 AC-044 US-018: a provider found by name opens its public profile', async ({ browser, page }) => {
    const providerContext = await browser.newContext();
    await signUpProvider(providerContext, { name: 'Clínica Perfil QA' });
    await publishService(providerContext, { name: 'Ecografía QA', modality: 'clinic' });
    await signUpOwner(page.context());
    const id = await providerIdOf(page.context(), 'Ecografía QA');
    await page.goto(`/owner/providers/${id}`);
    await expect(page.getByRole('heading', { name: 'Clínica Perfil QA', level: 1 })).toBeVisible();
    await providerContext.close();
  });
});
