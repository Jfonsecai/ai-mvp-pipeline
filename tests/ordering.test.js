// US-027 — IF-027 order context and IF-028 place order (AC-069..071, AC-089, AC-110).
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/application.js';
import { createOrderingRouter, validatePlaceOrder } from '../src/modules/ordering/ordering.js';
import { loadConfig } from '../src/shared/config.js';
import { fakeSessionDb, fixedClock, startApp, testConfig } from './helpers.js';

const OWNER = '33333333-3333-4333-8333-333333333333';
const PRODUCT = '22222222-2222-4222-8222-222222222222';
const PROVIDER = '11111111-1111-4111-8111-111111111111';
const row = { id: PRODUCT, name: 'Alimento', species: 'cat', price_cop: 45000, available: true, removed_at: null, provider_id: PROVIDER, provider_type: 'clinic', provider_name: 'Clínica Vet', provider_contact_phone: '3001234567' };

function makeDb(product = row, orders = []) {
  const sessions = fakeSessionDb({
    owner: { account_id: OWNER, account_type: 'owner', last_seen_at: new Date('2026-11-30T11:55:00Z'), absolute_expires_at: new Date('2026-11-30T20:00:00Z'), ended_at: null },
    other: { account_id: '44444444-4444-4444-8444-444444444444', account_type: 'owner', last_seen_at: new Date('2026-11-30T11:55:00Z'), absolute_expires_at: new Date('2026-11-30T20:00:00Z'), ended_at: null },
    provider: { account_id: PROVIDER, account_type: 'provider', last_seen_at: new Date('2026-11-30T11:55:00Z'), absolute_expires_at: new Date('2026-11-30T20:00:00Z'), ended_at: null },
  });
  const state = { inserted: null, orders: [...orders] };
  return {
    state,
    query(text, params = []) {
      if (/^\s*SELECT s\.account_id/.test(text) || /^\s*UPDATE session SET last_seen_at/.test(text)) return sessions.query(text, params);
          if (/FROM product_order po/.test(text)) {
        assert.match(text, /JOIN offering o ON o\.id = po\.product_id AND o\.provider_id = po\.provider_id/);
        assert.doesNotMatch(text, /o\.removed_at IS NULL/);
        assert.match(text, /ORDER BY po\.placed_at DESC/);
        return { rows: params[0] === OWNER ? orders : [] };
      }
      if (/SELECT o\.id, o\.name, o\.species/.test(text)) {
        assert.match(text, /p\.provider_id/);
        assert.match(text, /p\.provider_id = o\.provider_id/);
        return { rows: product ? [{ ...product }] : [] };
      }
      throw new Error(`Unexpected query: ${text}`);
    },
    async connect() {
      return {
        async query(text, params = []) {
          if (text === 'BEGIN' || text === 'COMMIT' || text === 'ROLLBACK') return { rows: [] };
          if (/FROM product_order po/.test(text) && /FOR UPDATE OF po/.test(text)) {
            assert.match(text, /po\.owner_id = \$2/);
            const found = state.orders.find((item) => item.id === params[0] && item.owner_id === params[1]);
            return { rows: found ? [{
              ...found,
              product_name: found.product_name ?? 'Alimento',
              provider_type: found.provider_type ?? 'clinic',
              provider_name: found.provider_name ?? 'Clínica Vet',
            }] : [] };
          }
          if (/UPDATE product_order/.test(text)) {
            assert.match(text, /status = 'cancelled'/);
            assert.match(text, /AND status = 'confirmed'/);
            const found = state.orders.find((item) => item.id === params[0] && item.owner_id === params[1] && item.status === 'confirmed');
            if (!found) return { rows: [] };
            found.status = 'cancelled';
            return { rows: [{ status: 'cancelled' }] };
          }
          if (/SELECT o\.id, o\.name/.test(text)) return { rows: product ? [{ ...product }] : [] };
          if (/INSERT INTO product_order/.test(text)) {
            state.inserted = params;
            const created = { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', product_id: PRODUCT, provider_id: PROVIDER, owner_id: params[0], product_name: 'Alimento', provider_type: 'clinic', provider_name: 'Clínica Vet', provider_contact_phone: product.provider_contact_phone, quantity: params[3], unit_price_cop: params[4], total_cop: params[3] * params[4], delivery_address: params[5], status: 'confirmed', placed_at: new Date('2026-11-30T12:00:00Z') };
            state.orders.push(created);
            return { rows: [created] };
          }
          throw new Error(`Unexpected query: ${text}`);
        }, release() {},
      };
    },
  };
}

const running = [];
async function open(db = makeDb(), features = ['orders']) {
  const server = await startApp(createApp({ config: testConfig({ FEATURES: features.join(',') }), db, clock: fixedClock('2026-11-30T12:00:00Z'), modules: [{ createRouter: createOrderingRouter }] }));
  running.push(server);
  return server.request;
}
after(async () => Promise.all(running.map((server) => server.close())));

const headers = { cookie: 'vetcare_session=owner', origin: 'https://vetcare.test', 'content-type': 'application/json' };

test('US-027 validator enforces quantity, address and request shape', () => {
  const good = { productId: PRODUCT, quantity: 2, deliveryAddress: '  Calle 1 # 2  ' };
  assert.deepEqual(validatePlaceOrder(good), { value: { productId: PRODUCT, quantity: 2, deliveryAddress: 'Calle 1 # 2' } });
  for (const quantity of [0, 100]) assert.deepEqual(validatePlaceOrder({ ...good, quantity }).fields, [{ field: 'quantity', reason: 'OUT_OF_RANGE' }]);
  assert.deepEqual(validatePlaceOrder({ ...good, quantity: 1.5 }).fields, [{ field: 'quantity', reason: 'INVALID_FORMAT' }]);
  assert.deepEqual(validatePlaceOrder({ ...good, deliveryAddress: '  ' }).fields, [{ field: 'deliveryAddress', reason: 'REQUIRED' }]);
  assert.deepEqual(validatePlaceOrder({ ...good, petId: PRODUCT }).fields, [{ field: 'petId', reason: 'NOT_ALLOWED' }]);
});

test('AC-069/071: owner places one confirmed order; no pet is required and price is captured atomically', async () => {
  const db = makeDb();
  const request = await open(db);
  const context = await request(`/api/products/${PRODUCT}/order-context`, { headers });
  assert.equal(context.status, 200);
  assert.equal((await context.json()).product.priceCop, 45000);
  const response = await request('/api/owner/orders', { method: 'POST', headers, body: JSON.stringify({ productId: PRODUCT, quantity: 2, deliveryAddress: 'Calle 1 # 2' }) });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', product: { id: PRODUCT, name: 'Alimento' }, provider: { id: PROVIDER, name: 'Clínica Vet', type: 'clinic', contactPhone: '3001234567' }, quantity: 2, unitPriceCop: 45000, totalCop: 90000, deliveryAddress: 'Calle 1 # 2', status: 'confirmed', placedAt: '2026-11-30T12:00:00.000Z' });
  assert.equal(db.state.inserted[0], OWNER);
  assert.equal(db.state.inserted[4], 45000);
});

test('AC-089: unavailable or removed products cannot be ordered', async () => {
  for (const product of [{ ...row, available: false }, { ...row, removed_at: new Date() }]) {
    const request = await open(makeDb(product));
    const response = await request('/api/owner/orders', { method: 'POST', headers, body: JSON.stringify({ productId: PRODUCT, quantity: 1, deliveryAddress: 'Calle 1' }) });
    assert.equal(response.status, 409);
    assert.deepEqual(await response.json(), { code: 'PRODUCT_UNAVAILABLE' });
  }
});

test('US-029 IF-029: owner order list returns details including soft-removed products and scopes by session owner', async () => {
  const placedAt = new Date('2026-11-29T18:30:00Z');
  const fixture = { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', product_id: PRODUCT, product_name: 'Alimento retirado', provider_id: PROVIDER, provider_type: 'clinic', provider_name: 'Clínica Vet', provider_contact_phone: '3001234567', quantity: 2, unit_price_cop: 45000, total_cop: 90000, delivery_address: 'Calle 1 # 2', status: 'in_delivery', placed_at: placedAt };
  const request = await open(makeDb(row, [fixture]));
  const response = await request('/api/owner/orders', { headers });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { orders: [{ id: fixture.id, product: { id: PRODUCT, name: 'Alimento retirado' }, provider: { id: PROVIDER, name: 'Clínica Vet', type: 'clinic', contactPhone: '3001234567' }, quantity: 2, unitPriceCop: 45000, totalCop: 90000, deliveryAddress: 'Calle 1 # 2', status: 'in_delivery', placedAt: placedAt.toISOString() }] });

  const otherOwner = await request('/api/owner/orders', { headers: { ...headers, cookie: 'vetcare_session=other' } });
  assert.deepEqual(await otherOwner.json(), { orders: [] });
});

test('US-029 IF-029 is owner-only and hidden when the orders switch is off', async () => {
  const request = await open(makeDb());
  const provider = await request('/api/owner/orders', { headers: { ...headers, cookie: 'vetcare_session=provider' } });
  assert.equal(provider.status, 404); // wrong account type is indistinguishable from an unavailable route
  const disabled = await open(makeDb(), []);
  const response = await disabled('/api/owner/orders', { headers });
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { code: 'NOT_FOUND' });
});

function savedOrder(status = 'confirmed', ownerId = OWNER) {
  return {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', owner_id: ownerId, product_id: PRODUCT,
    product_name: 'Alimento', provider_id: PROVIDER, provider_type: 'clinic', provider_name: 'Clínica Vet',
    quantity: 2, unit_price_cop: 45000, total_cop: 90000, delivery_address: 'Calle 1 # 2',
    status, placed_at: new Date('2026-11-29T18:30:00Z'),
  };
}

test('US-031 AC-096: owner cancels a confirmed order and receives the cancelled order', async () => {
  const db = makeDb(row, [savedOrder()]);
  const request = await open(db, ['orders', 'order_cancel_owner']);
  const response = await request(`/api/owner/orders/${savedOrder().id}/cancel`, { method: 'POST', headers });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'cancelled');
  assert.equal(db.state.orders[0].status, 'cancelled');
});

test('US-031 AC-097 / EDGE-022: in-delivery and closed orders cannot be cancelled', async () => {
  for (const status of ['in_delivery', 'closed']) {
    const db = makeDb(row, [savedOrder(status)]);
    const request = await open(db, ['orders', 'order_cancel_owner']);
    const response = await request(`/api/owner/orders/${savedOrder().id}/cancel`, { method: 'POST', headers });
    assert.equal(response.status, 409);
    assert.deepEqual(await response.json(), { code: 'ORDER_STATUS_CHANGED' });
    assert.equal(db.state.orders[0].status, status);
  }
});

test('US-031 cancellation is owner-only, hides another owner order, and has its own feature switch', async () => {
  const orderId = savedOrder().id;
  const request = await open(makeDb(row, [savedOrder()]), ['orders', 'order_cancel_owner']);
  const otherOwner = await request(`/api/owner/orders/${orderId}/cancel`, { method: 'POST', headers: { ...headers, cookie: 'vetcare_session=other' } });
  assert.equal(otherOwner.status, 404);
  const provider = await request(`/api/owner/orders/${orderId}/cancel`, { method: 'POST', headers: { ...headers, cookie: 'vetcare_session=provider' } });
  assert.equal(provider.status, 404);
  const disabled = await open(makeDb(row, [savedOrder()]), ['orders']);
  const response = await disabled(`/api/owner/orders/${orderId}/cancel`, { method: 'POST', headers });
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { code: 'NOT_FOUND' });
});

test('ordering operations stay hidden when the orders switch is off', async () => {
  const request = await open(makeDb(), []);
  const response = await request(`/api/products/${PRODUCT}/order-context`, { headers });
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { code: 'NOT_FOUND' });
});

// PRIOR-013 (decided at P08, 2026-12-01): the ordering switches are on in production. So that releasing the
// code is enough, an UNSET FEATURES in production means all five on; an explicit list or an empty value
// still wins (kill switch), and a typo is still refused. Outside production, unset means none.
test('production turns the ordering switches on by default and FEATURES still overrides it (PRIOR-013)', () => {
  const production = { NODE_ENV: 'production', APP_ORIGIN: 'https://vetcare.example' };
  const all = ['stock', 'orders', 'order_status', 'order_cancel_owner', 'order_cancel_provider'];
  assert.deepEqual([...loadConfig({ ...production, FEATURES: all.join(',') }).features].sort(), [...all].sort());
  assert.deepEqual([...loadConfig({ ...production, FEATURES: 'orders' }).features], ['orders']);
  assert.deepEqual([...loadConfig({ ...production, FEATURES: '' }).features], []);
  assert.deepEqual([...loadConfig(production).features].sort(), [...all].sort());
  assert.deepEqual([...loadConfig({ NODE_ENV: 'development', APP_ORIGIN: 'http://localhost:5173' }).features], []);
  assert.deepEqual([...loadConfig({ NODE_ENV: 'test', APP_ORIGIN: 'http://localhost:5173' }).features], []);
  assert.throws(() => loadConfig({ ...production, FEATURES: 'orders,order_cancel_ower' }), /unknown switch/);
});
