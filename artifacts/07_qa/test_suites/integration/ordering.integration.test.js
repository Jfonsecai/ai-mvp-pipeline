// P07.1 (iteration 3) — Integration tests of the ordering package: US-027 to US-033.
// The REAL composed application (src/modules/index.js) on a real PostgreSQL schema with every ordering
// switch on (stock, orders, order_status, order_cancel_owner, order_cancel_provider). Nothing is mocked.
// Expected behavior comes from the acceptance criteria of product_backlog_priori_v4.json and
// REQUIREMENTS_V4/V5 (BR-019..BR-031, EDGE-018..EDGE-026, P02-ASM-011/-012/-016), not from the code.
// Test ids: TEST-OR-1nn.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHarness, SKIP } from '../support/harness.js';

const ALL_SWITCHES = 'stock,orders,order_status,order_cancel_owner,order_cancel_provider';
let h;
let tag = 0;

before(async () => {
  if (SKIP) return;
  h = await createHarness({ config: { FEATURES: ALL_SWITCHES, SESSION_IDLE_MINUTES: '100000', SESSION_ABSOLUTE_HOURS: '100000' } });
});
after(async () => { if (h) await h.close(); });

/** A provider (clinic) with one available product at 25.000, plus two owners. Every test builds its own world. */
async function world({ price = 25000 } = {}) {
  tag += 1;
  const provider = await h.setupProvider('clinic', { name: `Clínica Pedidos ${tag}` });
  const other = await h.setupProvider('independent', { name: `Dr. Otro ${tag}` });
  const product = await h.publishProduct(provider, { name: `Collar ${tag}`, priceCop: price, species: 'dog' });
  const otherProduct = await h.publishProduct(other, { name: `Arena ${tag}`, priceCop: 18000, species: 'cat' });
  const ana = await h.signUpOwner({ name: 'Ana Dueña' });
  const luis = await h.signUpOwner({ name: 'Luis Otro' });
  return { provider, other, product, otherProduct, ana, luis };
}

const place = (owner, productId, over = {}) => h.request('POST', '/api/owner/orders', {
  session: owner, body: { productId, quantity: 2, deliveryAddress: 'Carrera 7 # 45-10, Cali', ...over },
});
const placeOk = async (owner, productId, over) => {
  const r = await place(owner, productId, over);
  assert.equal(r.status, 201, r.text);
  return r.body;
};
const ownerOrders = async (owner) => (await h.request('GET', '/api/owner/orders', { session: owner })).body.orders;
const providerOrders = async (provider) => (await h.request('GET', '/api/provider/orders', { session: provider })).body.orders;
const dbStatus = async (id) => (await h.admin.query('SELECT status FROM product_order WHERE id = $1', [id])).rows[0]?.status;
const dbCount = async (ownerId) => Number((await h.admin.query('SELECT count(*) FROM product_order WHERE owner_id = $1', [ownerId])).rows[0].count);
const advance = (provider, id, status) => h.request('PUT', `/api/provider/orders/${id}/status`, { session: provider, body: { status } });
const ownerCancel = (owner, id) => h.request('POST', `/api/owner/orders/${id}/cancel`, { session: owner });
const providerCancel = (provider, id) => h.request('POST', `/api/provider/orders/${id}/cancel`, { session: provider });
const fieldsOf = (r) => (r.body?.fields ?? []).map((f) => f.field);

describe('US-027 order a product to my address', { skip: SKIP }, () => {
  test('TEST-OR-101 AC-069: the order is registered directly as Confirmed with price × quantity, and both parties see it', async () => {
    const w = await world({ price: 25000 });
    const context = await h.request('GET', `/api/products/${w.product.id}/order-context`, { session: w.ana });
    assert.equal(context.status, 200);
    assert.equal(context.body.product.priceCop, 25000, 'the price is shown before ordering so the total can be shown');
    const order = await placeOk(w.ana, w.product.id, { quantity: 3 });
    assert.equal(order.status, 'confirmed', 'no request, reservation or payment step: it starts Confirmed (BR-019)');
    assert.equal(order.quantity, 3);
    assert.equal(order.unitPriceCop, 25000);
    assert.equal(order.totalCop, 75000);
    assert.equal(order.deliveryAddress, 'Carrera 7 # 45-10, Cali');
    assert.equal(order.product.id, w.product.id);
    assert.equal(order.provider.name, `Clínica Pedidos ${tag}`);
    assert.ok((await ownerOrders(w.ana)).some((o) => o.id === order.id), 'the owner sees it');
    const seen = (await providerOrders(w.provider)).find((o) => o.id === order.id);
    assert.ok(seen, 'the provider sees it');
    assert.equal(seen.status, 'confirmed');
  });

  test('TEST-OR-102 AC-070: without a delivery address the order is not placed and the address is indicated as required', async () => {
    const w = await world();
    for (const deliveryAddress of [undefined, null, '', '   ']) {
      const body = { productId: w.product.id, quantity: 1 };
      if (deliveryAddress !== undefined) body.deliveryAddress = deliveryAddress;
      const r = await h.request('POST', '/api/owner/orders', { session: w.ana, body });
      assert.equal(r.status, 422, `address ${JSON.stringify(deliveryAddress)}: ${r.text}`);
      assert.deepEqual(fieldsOf(r), ['deliveryAddress']);
      assert.equal(r.body.fields[0].reason, 'REQUIRED');
    }
    assert.equal(await dbCount(w.ana.id), 0, 'nothing was stored');
  });

  test('TEST-OR-103 AC-110: a quantity below 1 or above 99, or not a whole number, is rejected; 1 and 99 are accepted', async () => {
    const w = await world();
    for (const quantity of [0, -1, 100, 1000, 1.5, '3', null, true]) {
      const r = await place(w.ana, w.product.id, { quantity });
      assert.equal(r.status, 422, `quantity ${JSON.stringify(quantity)}: ${r.text}`);
      assert.ok(fieldsOf(r).includes('quantity'), `quantity ${JSON.stringify(quantity)} is indicated as invalid`);
    }
    assert.equal(await dbCount(w.ana.id), 0);
    assert.equal((await placeOk(w.ana, w.product.id, { quantity: 1 })).totalCop, 25000);
    assert.equal((await placeOk(w.ana, w.product.id, { quantity: 99 })).totalCop, 25000 * 99);
  });

  test('TEST-OR-104 AC-071: an owner with no registered pets can order (pets are required only to book)', async () => {
    const w = await world();
    const pets = (await h.request('GET', '/api/owner/pets', { session: w.ana })).body.pets;
    for (const pet of pets) assert.equal((await h.request('DELETE', `/api/owner/pets/${pet.id}`, { session: w.ana })).status, 200);
    assert.equal((await h.request('GET', '/api/owner/pets', { session: w.ana })).body.pets.length, 0);
    const r = await place(w.ana, w.product.id, { quantity: 1 });
    assert.equal(r.status, 201, r.text);
  });

  test('TEST-OR-105 AC-089 BR-030: a product that is not available or was removed cannot be ordered', async () => {
    const w = await world();
    const unavailable = await h.publishProduct(w.provider, { name: `Agotado ${tag}` });
    assert.equal((await h.request('PUT', `/api/provider/products/${unavailable.id}/availability`, { session: w.provider, body: { available: false } })).status, 200);
    const refused = await place(w.ana, unavailable.id);
    assert.equal(refused.status, 409);
    assert.equal(refused.body.code, 'PRODUCT_UNAVAILABLE');

    const removed = await h.publishProduct(w.provider, { name: `Retirado ${tag}` });
    assert.equal((await h.request('DELETE', `/api/provider/offerings/${removed.id}`, { session: w.provider })).status, 200);
    const refusedRemoved = await place(w.ana, removed.id);
    assert.equal(refusedRemoved.status, 409);
    assert.equal(refusedRemoved.body.code, 'PRODUCT_UNAVAILABLE');
    assert.equal(await dbCount(w.ana.id), 0);
  });

  test('TEST-OR-106 EDGE-018: a service id, an unknown id and a malformed id cannot be ordered', async () => {
    const w = await world();
    const service = await h.publishService(w.provider, { name: `Consulta ${tag}` });
    assert.equal((await place(w.ana, service.id)).body.code, 'PRODUCT_UNAVAILABLE', 'only products are orderable');
    assert.equal((await place(w.ana, '11111111-1111-4111-8111-111111111111')).body.code, 'PRODUCT_UNAVAILABLE');
    const bad = await place(w.ana, 'not-a-uuid');
    assert.equal(bad.status, 422);
    assert.ok(fieldsOf(bad).includes('productId'));
    assert.equal(await dbCount(w.ana.id), 0);
  });
});

describe('US-028 and US-029 order lists', { skip: SKIP }, () => {
  test('TEST-OR-110 AC-072 AC-073: a provider sees each own order with product, quantity, owner name, address and status, and no one else\'s', async () => {
    const w = await world();
    const mine = await placeOk(w.ana, w.product.id, { quantity: 4, deliveryAddress: 'Calle 1 # 2-3' });
    const theirs = await placeOk(w.luis, w.otherProduct.id);
    const list = await providerOrders(w.provider);
    assert.deepEqual(list.map((o) => o.id), [mine.id], 'AC-073: orders placed with another provider are not shown');
    assert.equal(list[0].product.name, `Collar ${tag}`);
    assert.equal(list[0].quantity, 4);
    assert.equal(list[0].ownerName, 'Ana Dueña');
    assert.equal(list[0].deliveryAddress, 'Calle 1 # 2-3');
    assert.equal(list[0].status, 'confirmed');
    assert.deepEqual((await providerOrders(w.other)).map((o) => o.id), [theirs.id]);
  });

  test('TEST-OR-111 AC-072 AC-090 EDGE-019 P02-ASM-012: orders of a product removed afterwards stay visible to both parties', async () => {
    const w = await world();
    const order = await placeOk(w.ana, w.product.id);
    assert.equal((await h.request('DELETE', `/api/provider/offerings/${w.product.id}`, { session: w.provider })).status, 200);
    const seenByProvider = (await providerOrders(w.provider)).find((o) => o.id === order.id);
    assert.ok(seenByProvider, 'the provider still sees it');
    assert.equal(seenByProvider.product.name, `Collar ${tag}`);
    const seenByOwner = (await ownerOrders(w.ana)).find((o) => o.id === order.id);
    assert.ok(seenByOwner, 'the owner still sees it');
    assert.equal(seenByOwner.product.name, `Collar ${tag}`);
    assert.equal(seenByOwner.status, 'confirmed');
  });

  test('TEST-OR-112 AC-090 AC-091: an owner sees product, quantity, provider, address and status of own orders only', async () => {
    const w = await world();
    const a = await placeOk(w.ana, w.product.id, { quantity: 5 });
    const l = await placeOk(w.luis, w.product.id, { quantity: 6 });
    const list = await ownerOrders(w.ana);
    assert.deepEqual(list.map((o) => o.id), [a.id]);
    assert.equal(list[0].quantity, 5);
    assert.equal(list[0].provider.name, `Clínica Pedidos ${tag}`);
    assert.equal(list[0].product.name, `Collar ${tag}`);
    assert.equal(list[0].deliveryAddress, 'Carrera 7 # 45-10, Cali');
    assert.equal(list[0].status, 'confirmed');
    assert.deepEqual((await ownerOrders(w.luis)).map((o) => o.id), [l.id]);
  });

  test('TEST-OR-113 NFR-002 BR-028: the provider sees the owner\'s name only, never their email or phone', async () => {
    const w = await world();
    await placeOk(w.ana, w.product.id);
    const raw = (await h.request('GET', '/api/provider/orders', { session: w.provider })).text;
    assert.ok(!raw.includes(w.ana.email), 'no owner email in the provider list');
    assert.ok(!/@/.test(raw), 'no email address of any kind');
    assert.deepEqual(Object.keys(JSON.parse(raw).orders[0]).sort(),
      ['deliveryAddress', 'id', 'ownerName', 'placedAt', 'product', 'quantity', 'status', 'totalCop', 'unitPriceCop']);
  });

  test('TEST-OR-114: the lists are ordered newest first and an empty list is an empty array', async () => {
    const w = await world();
    assert.deepEqual(await ownerOrders(w.ana), []);
    assert.deepEqual(await providerOrders(w.provider), []);
    const first = await placeOk(w.ana, w.product.id);
    h.clock.set(new Date(Date.now() + 60_000));
    const second = await placeOk(w.ana, w.product.id);
    const ids = (await ownerOrders(w.ana)).map((o) => o.id);
    assert.equal(ids.length, 2);
    assert.ok(ids.includes(first.id) && ids.includes(second.id));
    assert.equal(new Date((await ownerOrders(w.ana))[0].placedAt) >= new Date((await ownerOrders(w.ana))[1].placedAt), true, 'most recent first');
  });
});

describe('US-030 update the status of an order', { skip: SKIP }, () => {
  test('TEST-OR-120 AC-092 AC-093: Confirmed → Dispatched/In delivery → Closed, and the owner sees each new status', async () => {
    const w = await world();
    const order = await placeOk(w.ana, w.product.id);
    const dispatched = await advance(w.provider, order.id, 'in_delivery');
    assert.equal(dispatched.status, 200, dispatched.text);
    assert.equal(dispatched.body.status, 'in_delivery');
    assert.equal((await ownerOrders(w.ana)).find((o) => o.id === order.id).status, 'in_delivery');
    const delivered = await advance(w.provider, order.id, 'closed');
    assert.equal(delivered.status, 200);
    assert.equal(delivered.body.status, 'closed');
    assert.equal((await ownerOrders(w.ana)).find((o) => o.id === order.id).status, 'closed');
  });

  test('TEST-OR-121 AC-094 EDGE-023: skipping, moving back or repeating a status is not allowed and the status does not change', async () => {
    const w = await world();
    const order = await placeOk(w.ana, w.product.id);
    const refused = async (target, expected) => {
      const r = await advance(w.provider, order.id, target);
      assert.ok(r.status >= 400 && r.status < 500, `${expected} → ${target}: ${r.status} ${r.text}`);
      assert.equal(await dbStatus(order.id), expected, `status stays ${expected}`);
    };
    await refused('closed', 'confirmed');
    await refused('confirmed', 'confirmed');
    await advance(w.provider, order.id, 'in_delivery');
    await refused('in_delivery', 'in_delivery');
    await refused('confirmed', 'in_delivery');
    await advance(w.provider, order.id, 'closed');
    await refused('in_delivery', 'closed');
    await refused('confirmed', 'closed');
    await refused('closed', 'closed');
  });

  test('TEST-OR-122 AC-095 EDGE-024: an owner cannot change the status of their own order, and another provider cannot either', async () => {
    const w = await world();
    const order = await placeOk(w.ana, w.product.id);
    const byOwner = await advance(w.ana, order.id, 'in_delivery');
    assert.ok(byOwner.status >= 400, `owner attempt: ${byOwner.status}`);
    const byOther = await advance(w.other, order.id, 'in_delivery');
    assert.equal(byOther.status, 404, 'another provider does not even learn that the order exists');
    assert.equal(await dbStatus(order.id), 'confirmed');
  });

  test('TEST-OR-123 EDGE-026: a cancelled or closed order has no next step', async () => {
    const w = await world();
    const cancelled = await placeOk(w.ana, w.product.id);
    assert.equal((await ownerCancel(w.ana, cancelled.id)).status, 200);
    for (const target of ['in_delivery', 'closed']) {
      const r = await advance(w.provider, cancelled.id, target);
      assert.ok(r.status >= 400, `cancelled → ${target}: ${r.status}`);
    }
    assert.equal(await dbStatus(cancelled.id), 'cancelled');
  });
});

describe('US-031 and US-032 cancel an order', { skip: SKIP }, () => {
  test('TEST-OR-130 AC-096 P02-ASM-011: the owner cancels a Confirmed order; both parties see it as cancelled', async () => {
    const w = await world();
    const order = await placeOk(w.ana, w.product.id);
    const r = await ownerCancel(w.ana, order.id);
    assert.equal(r.status, 200, r.text);
    assert.equal(r.body.status, 'cancelled');
    assert.equal((await ownerOrders(w.ana)).find((o) => o.id === order.id).status, 'cancelled');
    assert.equal((await providerOrders(w.provider)).find((o) => o.id === order.id).status, 'cancelled');
  });

  test('TEST-OR-131 AC-097 EDGE-022: the owner cannot cancel a dispatched or closed order', async () => {
    const w = await world();
    const order = await placeOk(w.ana, w.product.id);
    await advance(w.provider, order.id, 'in_delivery');
    const r1 = await ownerCancel(w.ana, order.id);
    assert.equal(r1.status, 409);
    assert.equal(await dbStatus(order.id), 'in_delivery');
    await advance(w.provider, order.id, 'closed');
    const r2 = await ownerCancel(w.ana, order.id);
    assert.equal(r2.status, 409);
    assert.equal(await dbStatus(order.id), 'closed');
  });

  test('TEST-OR-132 AC-098 P02-ASM-011: the provider cancels a Confirmed order; both parties see it as cancelled', async () => {
    const w = await world();
    const order = await placeOk(w.ana, w.product.id);
    const r = await providerCancel(w.provider, order.id);
    assert.equal(r.status, 200, r.text);
    assert.equal(r.body.status, 'cancelled');
    assert.equal((await ownerOrders(w.ana)).find((o) => o.id === order.id).status, 'cancelled');
    assert.equal((await providerOrders(w.provider)).find((o) => o.id === order.id).status, 'cancelled');
  });

  test('TEST-OR-133 AC-099 EDGE-022: the provider cannot cancel a dispatched or closed order', async () => {
    const w = await world();
    const order = await placeOk(w.ana, w.product.id);
    await advance(w.provider, order.id, 'in_delivery');
    assert.equal((await providerCancel(w.provider, order.id)).status, 409);
    assert.equal(await dbStatus(order.id), 'in_delivery');
    await advance(w.provider, order.id, 'closed');
    assert.equal((await providerCancel(w.provider, order.id)).status, 409);
    assert.equal(await dbStatus(order.id), 'closed');
  });

  test('TEST-OR-134 BR-029: a cancelled order cannot be cancelled again by either party, and cancelling is final', async () => {
    const w = await world();
    const order = await placeOk(w.ana, w.product.id);
    assert.equal((await ownerCancel(w.ana, order.id)).status, 200);
    assert.equal((await ownerCancel(w.ana, order.id)).status, 409);
    assert.equal((await providerCancel(w.provider, order.id)).status, 409);
    assert.equal(await dbStatus(order.id), 'cancelled');
  });

  test('TEST-OR-135: an owner cannot cancel another owner\'s order and a provider cannot cancel another provider\'s order', async () => {
    const w = await world();
    const order = await placeOk(w.ana, w.product.id);
    assert.equal((await ownerCancel(w.luis, order.id)).status, 404);
    assert.equal((await providerCancel(w.other, order.id)).status, 404);
    assert.equal(await dbStatus(order.id), 'confirmed');
  });

  test('TEST-OR-136: a cancellation and a dispatch at the same moment have exactly one winner', async () => {
    const w = await world();
    for (let i = 0; i < 3; i += 1) {
      const order = await placeOk(w.ana, w.product.id);
      const [cancel, dispatch] = await Promise.all([ownerCancel(w.ana, order.id), advance(w.provider, order.id, 'in_delivery')]);
      assert.deepEqual([cancel.status, dispatch.status].sort(), [200, 409], `round ${i}`);
      assert.equal(await dbStatus(order.id), cancel.status === 200 ? 'cancelled' : 'in_delivery');
    }
  });
});

describe('US-033 indicate whether a product is in stock', { skip: SKIP }, () => {
  test('TEST-OR-140 AC-111 BR-031: a newly published product is available', async () => {
    const w = await world();
    assert.equal(w.product.available, true);
    const context = await h.request('GET', `/api/products/${w.product.id}/order-context`, { session: w.ana });
    assert.equal(context.body.product.available, true);
  });

  test('TEST-OR-141 AC-100 P02-ASM-016: a product marked not available is still visible to owners but cannot be ordered', async () => {
    const w = await world();
    const marked = await h.request('PUT', `/api/provider/products/${w.product.id}/availability`, { session: w.provider, body: { available: false } });
    assert.equal(marked.status, 200, marked.text);
    assert.equal(marked.body.available, false);
    const found = (await h.request('GET', `/api/search?q=${encodeURIComponent(`Collar ${tag}`)}`, { session: w.ana })).body.results.find((r) => r.id === w.product.id);
    assert.ok(found, 'owners can still see it');
    assert.equal(found.available, false, 'and are told it is not available');
    const profile = await h.request('GET', `/api/providers/${found.provider.id}`, { session: w.ana });
    assert.equal(profile.status, 200);
    const refused = await place(w.ana, w.product.id);
    assert.equal(refused.status, 409);
    assert.equal(refused.body.code, 'PRODUCT_UNAVAILABLE');
  });

  test('TEST-OR-142 AC-101: marking the product available again lets owners order it', async () => {
    const w = await world();
    await h.request('PUT', `/api/provider/products/${w.product.id}/availability`, { session: w.provider, body: { available: false } });
    assert.equal((await place(w.ana, w.product.id)).status, 409);
    const again = await h.request('PUT', `/api/provider/products/${w.product.id}/availability`, { session: w.provider, body: { available: true } });
    assert.equal(again.status, 200);
    assert.equal(again.body.available, true);
    assert.equal((await place(w.ana, w.product.id)).status, 201);
  });

  test('TEST-OR-143: availability needs a boolean, only the owning provider can change it, and existing orders are not affected', async () => {
    const w = await world();
    const order = await placeOk(w.ana, w.product.id);
    for (const available of ['false', 0, null, undefined]) {
      const r = await h.request('PUT', `/api/provider/products/${w.product.id}/availability`, { session: w.provider, body: available === undefined ? {} : { available } });
      assert.equal(r.status, 422, `available ${JSON.stringify(available)}`);
    }
    assert.equal((await h.request('PUT', `/api/provider/products/${w.product.id}/availability`, { session: w.other, body: { available: false } })).status, 404);
    await h.request('PUT', `/api/provider/products/${w.product.id}/availability`, { session: w.provider, body: { available: false } });
    assert.equal(await dbStatus(order.id), 'confirmed', 'marking a product not available does not touch an order already placed');
  });
});
