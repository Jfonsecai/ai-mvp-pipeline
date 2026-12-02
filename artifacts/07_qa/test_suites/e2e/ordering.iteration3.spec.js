// P07.1 (iteration 3) — Browser tests of the ordering package (US-027..US-033) through the real screens:
// SCR-UX-004/-015/-016/-017 and the catalog stock switch, with every ordering switch on.
// Expected texts come from UX_SPEC_V2 (SCR-UX-015, -016, -017, COMP-UX-020, COMP-UX-022, MSG-QTY, MSG-PAY-OUTSIDE)
// and REQUIREMENTS_V3/V5. Data is created through the real API; nothing in the business path is mocked.
// Test ids: TEST-E2E-3nn. Run with playwright.qa-iteration3.config.js.
import { expect, test } from '@playwright/test';
import { api, publishProduct, signUpOwner, signUpProvider } from './qa-helpers.js';

const tagOf = () => Array.from({ length: 6 }, () => 'bcdfghjklmnprstvz'[Math.floor(Math.random() * 17)]).join('');
const cop = (n) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n).replace(/ /g, ' ');

/** A clinic with one product (provider browser context) and a signed-in owner (the test's own page). */
async function world(browser, page, { price = 30000 } = {}) {
  const tag = tagOf();
  const providerContext = await browser.newContext({ locale: 'es-CO', timezoneId: 'America/Bogota' });
  const clinic = `Clínica Pedidos ${tag}`;
  await signUpProvider(providerContext, { name: clinic, phone: '6015550123', address: 'Carrera 15 # 93-40' });
  const productName = `Collar ${tag}`;
  const product = await publishProduct(providerContext, { name: productName, priceCop: price, species: 'dog' });
  const owner = await signUpOwner(page.context(), { name: 'Dueña Pedidos' });
  const providerPage = await providerContext.newPage();
  return { tag, clinic, productName, product, owner, providerContext, providerPage };
}

async function placeOrder(page, w, { quantity = 3, address = 'Calle 80 # 10-20, apto 301' } = {}) {
  const r = await api(page.context(), 'POST', '/api/owner/orders', { productId: w.product.id, quantity, deliveryAddress: address });
  expect(r.status, JSON.stringify(r.body)).toBe(201);
  return r.body;
}

async function search(page, text) {
  await page.goto('/owner/home');
  await page.getByLabel('Servicio, producto o proveedor').fill(text);
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(page.getByRole('heading', { level: 2, name: text })).toBeVisible();
}

const cardOf = (page, name) => page.locator('article', { has: page.getByRole('heading', { name }) });
const submitButton = (page) => page.getByRole('button', { name: /Confirmar pedido|Hacer pedido/ });

test.describe('US-027 ordering from the search to «Mis pedidos»', () => {
  test('TEST-E2E-301 AC-069: search, «Pedir producto», quantity and total, confirm → «Mis pedidos» with the toast and a «Confirmado» card', async ({ browser, page }) => {
    const w = await world(browser, page, { price: 30000 });
    await search(page, w.productName);
    await page.getByRole('link', { name: `Pedir producto: ${w.productName}` }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Pedir producto' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: w.productName })).toBeVisible();
    await expect(page.getByText(`${w.clinic} · ${cop(30000)} por unidad`)).toBeVisible();
    await expect(page.getByText(`Total: ${cop(30000)}`)).toBeVisible(); // default quantity 1
    await page.getByLabel('Cantidad (1 a 99)').fill('3');
    await expect(page.getByText(`Total: ${cop(90000)}`)).toBeVisible();
    await page.getByLabel('Dirección de entrega').fill('Calle 80 # 10-20, apto 301');
    await submitButton(page).click();
    await expect(page).toHaveURL(/\/owner\/orders$/);
    await expect(page.getByText('Pedido realizado. El proveedor lo entregará en la dirección indicada.')).toBeVisible();
    const card = cardOf(page, w.productName);
    await expect(card.getByText('Confirmado', { exact: true })).toBeVisible();
    await expect(card).toContainText('Cantidad3');
    await expect(card).toContainText(cop(90000));
    await expect(card).toContainText(w.clinic);
    await expect(card).toContainText('Calle 80 # 10-20, apto 301');
  });

  test('TEST-E2E-302 SCR-UX-015 MSG-PAY-OUTSIDE: under the total, the order form says the payment is agreed with the provider and that VetCare processes no payments', async ({ browser, page }) => {
    const w = await world(browser, page);
    await page.goto(`/owner/products/${w.product.id}/order`);
    await expect(page.getByRole('heading', { level: 1, name: 'Pedir producto' })).toBeVisible();
    await expect(page.getByText('El pago se acuerda directamente con el proveedor; VetCare no procesa pagos.')).toBeVisible();
  });

  test('TEST-E2E-303 AC-070 AC-110 EDGE-018 EDGE-029: no address, or a quantity outside 1–99 or not whole, is not placed; the total shows «—»', async ({ browser, page }) => {
    const w = await world(browser, page);
    await page.goto(`/owner/products/${w.product.id}/order`);
    await page.getByLabel('Cantidad (1 a 99)').fill('2');
    await submitButton(page).click();
    await expect(page.getByRole('alert')).toContainText('dirección de entrega');
    await page.getByLabel('Dirección de entrega').fill('Calle 1');
    for (const quantity of ['0', '100', '', '-3', '2.5']) {
      await page.getByLabel('Cantidad (1 a 99)').fill(quantity);
      await expect(page.getByText('Total: —'), `quantity «${quantity}»`).toBeVisible();
      await submitButton(page).click();
      await expect(page.getByRole('alert'), `quantity «${quantity}»`).toContainText('cantidad entre 1 y 99');
    }
    await expect(page).toHaveURL(/\/order$/);
    expect((await api(page.context(), 'GET', '/api/owner/orders')).body.orders).toHaveLength(0);
  });

  test('TEST-E2E-304 AC-071 BR-021: the order form does not ask for a pet and the order is placed', async ({ browser, page }) => {
    const w = await world(browser, page);
    await page.goto(`/owner/products/${w.product.id}/order`);
    await expect(page.getByLabel(/mascota/i)).toHaveCount(0);
    await page.getByLabel('Dirección de entrega').fill('Calle 5 # 6-7');
    await submitButton(page).click();
    await expect(page).toHaveURL(/\/owner\/orders$/);
    await expect(page.getByText('Pedido realizado.')).toBeVisible();
  });

  test('TEST-E2E-305 SCR-UX-016: no orders yet shows the empty state with a way back to the search', async ({ page }) => {
    await signUpOwner(page.context(), { name: 'Sin Pedidos' });
    await page.goto('/owner/orders');
    await expect(page.getByRole('heading', { name: 'Aún no tienes pedidos' })).toBeVisible();
    await page.getByRole('link', { name: 'Buscar productos' }).click();
    await expect(page).toHaveURL(/\/owner\/home/);
  });

  test('TEST-E2E-306 SCR-UX-015 C: the primary button is «Hacer pedido»', async ({ browser, page }) => {
    const w = await world(browser, page);
    await page.goto(`/owner/products/${w.product.id}/order`);
    await expect(page.getByRole('button', { name: 'Hacer pedido' })).toBeVisible();
  });

  test('TEST-E2E-307 MSG-QTY: a quantity outside 1–99 shows «Escribe una cantidad entre 1 y 99.»', async ({ browser, page }) => {
    const w = await world(browser, page);
    await page.goto(`/owner/products/${w.product.id}/order`);
    await page.getByLabel('Cantidad (1 a 99)').fill('100');
    await page.getByLabel('Dirección de entrega').fill('Calle 1');
    await submitButton(page).click();
    await expect(page.getByText('Escribe una cantidad entre 1 y 99.')).toBeVisible();
  });

  test('TEST-E2E-308 EDGE-021 AC-089 MSG-UNAVAILABLE: a product removed while the form is open shows «Este producto ya no está disponible.»', async ({ browser, page }) => {
    const w = await world(browser, page);
    await page.goto(`/owner/products/${w.product.id}/order`);
    await page.getByLabel('Dirección de entrega').fill('Calle 9 # 8-7');
    expect((await api(w.providerContext, 'DELETE', `/api/provider/offerings/${w.product.id}`)).status).toBe(200);
    await submitButton(page).click();
    await expect(page.getByRole('alert')).toContainText('Este producto ya no está disponible.');
    await expect(page).toHaveURL(/\/order$/);
  });
});

test.describe('US-028 US-029 US-030 the provider works the orders', () => {
  test('TEST-E2E-310 AC-072 AC-092 AC-093: the provider sees the order, dispatches and delivers it; the owner sees each status and no controls', async ({ browser, page }) => {
    const w = await world(browser, page);
    await placeOrder(page, w, { quantity: 3 });
    const p = w.providerPage;
    await p.goto('/provider/orders');
    await expect(p.getByRole('heading', { level: 1, name: 'Pedidos' })).toBeVisible();
    const card = cardOf(p, w.productName);
    await expect(card).toContainText('Dueña Pedidos');
    await expect(card).toContainText('Calle 80 # 10-20, apto 301');
    await expect(card.getByText('Confirmado', { exact: true })).toBeVisible();

    await p.getByRole('button', { name: `Marcar como despachado: ${w.productName}` }).click();
    await expect(p.getByText('Pedido marcado como despachado.')).toBeVisible();
    await expect(card.getByText('En camino', { exact: true })).toBeVisible();

    await page.goto('/owner/orders');
    await expect(cardOf(page, w.productName).getByText('En camino', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /Marcar como|Cancelar pedido/ })).toHaveCount(0);

    await p.getByRole('button', { name: `Marcar como entregado: ${w.productName}` }).click();
    await expect(p.getByText('Pedido marcado como entregado.')).toBeVisible();
    await expect(card.getByText('Entregado', { exact: true })).toBeVisible();
    await expect(card.getByRole('button')).toHaveCount(0);
    await page.reload();
    await expect(cardOf(page, w.productName).getByText('Entregado', { exact: true })).toBeVisible();
  });

  test('TEST-E2E-311 AC-073 AC-091: another provider and another owner see none of these orders', async ({ browser, page }) => {
    const w = await world(browser, page);
    await placeOrder(page, w);
    const strangerProvider = await browser.newContext();
    await signUpProvider(strangerProvider, { name: `Clínica Ajena ${w.tag}` });
    const sp = await strangerProvider.newPage();
    await sp.goto('/provider/orders');
    await expect(sp.getByRole('heading', { name: 'Aún no tienes pedidos' })).toBeVisible();
    await expect(sp.getByText(w.productName)).toHaveCount(0);
    const strangerOwner = await browser.newContext();
    await signUpOwner(strangerOwner, { name: 'Otra Dueña' });
    const so = await strangerOwner.newPage();
    await so.goto('/owner/orders');
    await expect(so.getByRole('heading', { name: 'Aún no tienes pedidos' })).toBeVisible();
    await expect(so.getByText(w.productName)).toHaveCount(0);
  });

  test('TEST-E2E-312 AC-085 EDGE-019: after the provider removes the product, both parties still see the order with its name and status', async ({ browser, page }) => {
    const w = await world(browser, page);
    await placeOrder(page, w);
    expect((await api(w.providerContext, 'DELETE', `/api/provider/offerings/${w.product.id}`)).status).toBe(200);
    await w.providerPage.goto('/provider/orders');
    await expect(w.providerPage.getByRole('heading', { name: w.productName })).toBeVisible();
    await page.goto('/owner/orders');
    await expect(page.getByRole('heading', { name: w.productName })).toBeVisible();
    await expect(page.getByText('Confirmado', { exact: true })).toBeVisible();
  });

  test('TEST-E2E-313 COMP-UX-020 EDGE-022: a provider card that is stale (the owner cancelled meanwhile) shows the status-changed alert and reloads', async ({ browser, page }) => {
    const w = await world(browser, page);
    const order = await placeOrder(page, w);
    await w.providerPage.goto('/provider/orders');
    expect((await api(page.context(), 'POST', `/api/owner/orders/${order.id}/cancel`)).status).toBe(200);
    await w.providerPage.getByRole('button', { name: `Marcar como despachado: ${w.productName}` }).click();
    await expect(w.providerPage.getByRole('alert')).toContainText('Este pedido cambió de estado. Actualizamos la información.');
    await expect(cardOf(w.providerPage, w.productName).getByText('Cancelado', { exact: true })).toBeVisible();
  });
});

test.describe('US-031 US-032 cancelling', () => {
  test('TEST-E2E-320 AC-096 COMP-UX-022: the owner cancels through the dialog; Escape and «No, volver» change nothing and return the focus; the provider then sees «Cancelado»', async ({ browser, page }) => {
    const w = await world(browser, page);
    await placeOrder(page, w);
    await page.goto('/owner/orders');
    const open = page.getByRole('button', { name: `Cancelar pedido: ${w.productName}` });
    await open.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: '¿Cancelar este pedido?' })).toBeVisible();
    await expect(dialog).toContainText('El pedido quedará cancelado y no se podrá reactivar.');
    await expect(dialog.getByRole('button', { name: 'No, volver' })).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(open).toBeFocused();
    await open.click();
    await dialog.getByRole('button', { name: 'No, volver' }).click();
    await expect(open).toBeFocused();
    expect((await api(page.context(), 'GET', '/api/owner/orders')).body.orders[0].status).toBe('confirmed');

    await open.click();
    await dialog.getByRole('button', { name: 'Sí, cancelar pedido' }).click();
    await expect(page.getByText('Pedido cancelado.')).toBeVisible();
    await expect(cardOf(page, w.productName).getByText('Cancelado', { exact: true })).toBeVisible();
    await expect(page.locator('section', { has: page.locator('#owner-orders-finished') }).getByRole('heading', { name: w.productName })).toBeVisible();
    await expect(page.getByRole('button', { name: `Cancelar pedido: ${w.productName}` })).toHaveCount(0);

    await w.providerPage.goto('/provider/orders');
    const theirs = cardOf(w.providerPage, w.productName);
    await expect(theirs.getByText('Cancelado', { exact: true })).toBeVisible();
    await expect(theirs.getByRole('button')).toHaveCount(0);
  });

  test('TEST-E2E-321 AC-097 EDGE-022: a stale owner card cancelled after dispatch shows the status-changed alert, reloads and offers no cancel', async ({ browser, page }) => {
    const w = await world(browser, page);
    const order = await placeOrder(page, w);
    await page.goto('/owner/orders');
    await page.getByRole('button', { name: `Cancelar pedido: ${w.productName}` }).click();
    expect((await api(w.providerContext, 'PUT', `/api/provider/orders/${order.id}/status`, { status: 'in_delivery' })).status).toBe(200);
    await page.getByRole('dialog').getByRole('button', { name: 'Sí, cancelar pedido' }).click();
    await expect(page.getByRole('alert')).toContainText('Este pedido cambió de estado. Actualizamos la información.');
    await expect(cardOf(page, w.productName).getByText('En camino', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: `Cancelar pedido: ${w.productName}` })).toHaveCount(0);
  });

  test('TEST-E2E-322 AC-098: the provider cancels through the dialog and the owner sees «Cancelado»; no action remains on the card', async ({ browser, page }) => {
    const w = await world(browser, page);
    await placeOrder(page, w);
    const p = w.providerPage;
    await p.goto('/provider/orders');
    await p.getByRole('button', { name: `Cancelar pedido: ${w.productName}` }).click();
    await expect(p.getByRole('dialog').getByRole('heading', { name: '¿Cancelar este pedido?' })).toBeVisible();
    await p.getByRole('dialog').getByRole('button', { name: 'Sí, cancelar pedido' }).click();
    await expect(p.getByText('Pedido cancelado.')).toBeVisible();
    const card = cardOf(p, w.productName);
    await expect(card.getByText('Cancelado', { exact: true })).toBeVisible();
    await expect(card.getByRole('button')).toHaveCount(0);
    await page.goto('/owner/orders');
    await expect(cardOf(page, w.productName).getByText('Cancelado', { exact: true })).toBeVisible();
  });

  test('TEST-E2E-323 AC-099: a dispatched order has no «Cancelar pedido» for the provider, only «Marcar como entregado»', async ({ browser, page }) => {
    const w = await world(browser, page);
    const order = await placeOrder(page, w);
    expect((await api(w.providerContext, 'PUT', `/api/provider/orders/${order.id}/status`, { status: 'in_delivery' })).status).toBe(200);
    await w.providerPage.goto('/provider/orders');
    await expect(w.providerPage.getByRole('button', { name: `Marcar como entregado: ${w.productName}` })).toBeVisible();
    await expect(w.providerPage.getByRole('button', { name: `Cancelar pedido: ${w.productName}` })).toHaveCount(0);
  });
});

test.describe('US-033 stock', () => {
  test('TEST-E2E-330 AC-100 AC-101 AC-111: a published product is available; the provider switches it off and on; owners still see it but cannot order it while it is off', async ({ browser, page }) => {
    const w = await world(browser, page);
    const p = w.providerPage;
    await p.goto('/provider/catalog');
    const toggle = p.getByRole('switch', { name: `Disponible: ${w.productName}` });
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(p.getByText('Producto marcado como no disponible.')).toBeVisible();
    await expect(toggle).not.toBeChecked();

    await search(page, w.productName);
    await expect(page.locator('li.search-result', { hasText: w.productName })).toContainText('No disponible');
    await page.goto(`/owner/products/${w.product.id}/order`);
    await expect(page.getByText('Este producto no está disponible para pedidos.')).toBeVisible();
    await expect(submitButton(page)).toBeDisabled();

    await toggle.click();
    await expect(p.getByText('Producto marcado como disponible.')).toBeVisible();
    await search(page, w.productName);
    await expect(page.getByRole('link', { name: `Pedir producto: ${w.productName}` })).toBeVisible();
  });

  test('TEST-E2E-331 SCR-UX-004 AC-100: a «No disponible» product has no «Pedir» action in the search results', async ({ browser, page }) => {
    const w = await world(browser, page);
    expect((await api(w.providerContext, 'PUT', `/api/provider/products/${w.product.id}/availability`, { available: false })).status).toBe(200);
    await search(page, w.productName);
    const result = page.locator('li.search-result', { hasText: w.productName });
    await expect(result).toContainText('No disponible');
    await expect(result.getByRole('link', { name: /Pedir/ })).toHaveCount(0);
  });
});

test.describe('navigation and layout', () => {
  test('TEST-E2E-340: with the ordering switches on, the owner has «Mis pedidos» and the provider has «Pedidos»', async ({ browser, page }) => {
    const w = await world(browser, page);
    await page.goto('/owner/home');
    await expect(page.getByRole('navigation', { name: 'Menú principal' }).getByRole('link', { name: 'Mis pedidos' })).toBeVisible();
    await w.providerPage.goto('/provider/orders');
    await expect(w.providerPage.getByRole('navigation', { name: 'Menú principal' }).getByRole('link', { name: 'Pedidos' })).toBeVisible();
  });

  test('TEST-E2E-341 NFR (375 px): the order form, «Mis pedidos», the cancel dialog and «Pedidos» fit a phone without horizontal scrolling', async ({ browser, page }) => {
    const w = await world(browser, page);
    await placeOrder(page, w);
    await page.setViewportSize({ width: 375, height: 812 });
    const overflow = (target) => target.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await page.goto(`/owner/products/${w.product.id}/order`);
    await expect(page.getByRole('heading', { level: 1, name: 'Pedir producto' })).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(1);
    await page.goto('/owner/orders');
    await expect(page.getByRole('heading', { level: 1, name: 'Mis pedidos' })).toBeVisible();
    expect(await overflow(page)).toBeLessThanOrEqual(1);
    await page.getByRole('button', { name: `Cancelar pedido: ${w.productName}` }).click();
    const box = await page.getByRole('dialog').boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(376);
    await page.keyboard.press('Escape');
    await w.providerPage.setViewportSize({ width: 375, height: 812 });
    await w.providerPage.goto('/provider/orders');
    await expect(w.providerPage.getByRole('heading', { level: 1, name: 'Pedidos' })).toBeVisible();
    expect(await overflow(w.providerPage)).toBeLessThanOrEqual(1);
  });
});
