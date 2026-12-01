// US-030 — IF-031 advance order status (AC-092 to AC-095; BR-023; EDGE-023, EDGE-024, EDGE-026).
// Fake database; the same rules are checked against PostgreSQL in ordering-status.database.test.js.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/application.js';
import { ORDER_STATUS_STEPS, createOrderingRouter, providerOrder, validateAdvanceOrder } from '../src/modules/ordering/ordering.js';
import { fakeSessionDb, fixedClock, startApp, testConfig } from './helpers.js';
import { providerOrderCanCancel } from '../client/src/orders/orderStatus.js';

const OWNER = '33333333-3333-4333-8333-333333333333';
const PROVIDER = '11111111-1111-4111-8111-111111111111';
const OTHER_PROVIDER = '55555555-5555-4555-8555-555555555555';
const PRODUCT = '22222222-2222-4222-8222-222222222222';
const ORDER = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const NOW = '2026-11-30T12:00:00.000Z';
const STATUSES = ['confirmed', 'in_delivery', 'closed', 'cancelled'];

function savedOrder(status = 'confirmed') {
  return {
    id: ORDER, owner_id: OWNER, provider_id: PROVIDER, product_id: PRODUCT, product_name: 'Alimento',
    owner_name: 'Ana Dueña', quantity: 2, unit_price_cop: 45000, total_cop: 90000,
    delivery_address: 'Calle 1 # 2', status, placed_at: new Date('2026-11-29T18:30:00Z'),
  };
}

function makeDb(orders = [savedOrder()]) {
  const at = { last_seen_at: new Date('2026-11-30T11:55:00Z'), absolute_expires_at: new Date('2026-11-30T20:00:00Z'), ended_at: null };
  const sessions = fakeSessionDb({
    owner: { account_id: OWNER, account_type: 'owner', ...at },
    provider: { account_id: PROVIDER, account_type: 'provider', ...at },
    other: { account_id: OTHER_PROVIDER, account_type: 'provider', ...at },
  });
  const state = { orders: orders.map((item) => ({ ...item })), updates: [] };
  return {
    state,
    query(text, params = []) {
      if (/^\s*SELECT s\.account_id/.test(text) || /^\s*UPDATE session SET last_seen_at/.test(text)) return sessions.query(text, params);
      throw new Error(`Unexpected query: ${text}`);
    },
    async connect() {
      return {
        async query(text, params = []) {
          if (text === 'BEGIN' || text === 'COMMIT' || text === 'ROLLBACK') return { rows: [] };
          if (/FROM product_order po/.test(text) && /FOR UPDATE OF po/.test(text)) {
            assert.match(text, /po\.provider_id = \$2/);
            assert.match(text, /a\.name AS owner_name/);
            assert.doesNotMatch(text, /email|phone/);
            const found = state.orders.find((item) => item.id === params[0] && item.provider_id === params[1]);
            return { rows: found ? [{ ...found }] : [] };
          }
          if (/UPDATE product_order/.test(text)) {
            assert.match(text, /AND provider_id = \$2 AND status = \$4/);
            const [id, providerId, target, expected, changedAt] = params;
            state.updates.push({ target, expected, changedAt });
            const found = state.orders.find((item) => item.id === id && item.provider_id === providerId && item.status === expected);
            if (!found) return { rows: [] };
            found.status = target;
            return { rows: [{ status: target }] };
          }
          throw new Error(`Unexpected query: ${text}`);
        },
        release() {},
      };
    },
  };
}

const running = [];
async function open(db = makeDb(), features = ['orders', 'order_status']) {
  const server = await startApp(createApp({ config: testConfig({ FEATURES: features.join(',') }), db, clock: fixedClock(NOW), modules: [{ createRouter: createOrderingRouter }] }));
  running.push(server);
  return server.request;
}
after(async () => Promise.all(running.map((server) => server.close())));

const J = { origin: 'https://vetcare.test', 'content-type': 'application/json' };
const as = (token) => ({ ...J, cookie: `vetcare_session=${token}` });
const advance = (request, status, { token = 'provider', orderId = ORDER, body } = {}) =>
  request(`/api/provider/orders/${orderId}/status`, { method: 'PUT', headers: as(token), body: JSON.stringify(body ?? { status }) });
const cancelProvider = (request, { token = 'provider', orderId = ORDER } = {}) =>
  request(`/api/provider/orders/${orderId}/cancel`, { method: 'POST', headers: as(token) });

test('US-030 the forward steps are exactly confirmed → in_delivery → closed', () => {
  assert.deepEqual({ ...ORDER_STATUS_STEPS }, { in_delivery: 'confirmed', closed: 'in_delivery' });
});

test('US-030 validator accepts only { status: in_delivery | closed }', () => {
  assert.deepEqual(validateAdvanceOrder({ status: 'in_delivery' }), { value: { status: 'in_delivery' } });
  assert.deepEqual(validateAdvanceOrder({ status: 'closed' }), { value: { status: 'closed' } });
  for (const status of ['confirmed', 'cancelled', 'CLOSED', 'toString', '__proto__', 'hasOwnProperty', 3, true, ['closed'], {}]) {
    assert.deepEqual(validateAdvanceOrder({ status }).fields, [{ field: 'status', reason: 'INVALID_FORMAT' }], String(status));
  }
  for (const body of [undefined, null, 'closed', ['closed']]) assert.deepEqual(validateAdvanceOrder(body).fields, [{ field: 'status', reason: 'REQUIRED' }]);
  assert.deepEqual(validateAdvanceOrder({}).fields, [{ field: 'status', reason: 'REQUIRED' }]);
  assert.deepEqual(validateAdvanceOrder({ status: '' }).fields, [{ field: 'status', reason: 'REQUIRED' }]);
  assert.deepEqual(validateAdvanceOrder({ status: 'closed', ownerId: OWNER }).fields, [{ field: 'ownerId', reason: 'NOT_ALLOWED' }]);
});

test('US-030 providerOrder exposes the owner name only (NFR-002) and no provider object', () => {
  const body = providerOrder({ ...savedOrder('in_delivery'), owner_email: 'x@y.z' });
  assert.deepEqual(Object.keys(body).sort(), ['deliveryAddress', 'id', 'ownerName', 'placedAt', 'product', 'quantity', 'status', 'totalCop', 'unitPriceCop']);
  assert.equal(body.ownerName, 'Ana Dueña');
});

test('AC-092: the provider marks a confirmed order as dispatched; it becomes in_delivery', async () => {
  const db = makeDb();
  const response = await advance(await open(db), 'in_delivery');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    id: ORDER, product: { id: PRODUCT, name: 'Alimento' }, ownerName: 'Ana Dueña', quantity: 2,
    unitPriceCop: 45000, totalCop: 90000, deliveryAddress: 'Calle 1 # 2', status: 'in_delivery',
    placedAt: '2026-11-29T18:30:00.000Z',
  });
  assert.equal(db.state.orders[0].status, 'in_delivery');
  assert.deepEqual(db.state.updates, [{ target: 'in_delivery', expected: 'confirmed', changedAt: new Date(NOW) }]);
});

test('AC-093: the provider marks an in-delivery order as delivered; it becomes closed', async () => {
  const db = makeDb([savedOrder('in_delivery')]);
  const response = await advance(await open(db), 'closed');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'closed');
  assert.equal(db.state.orders[0].status, 'closed');
});

test('AC-094 / EDGE-023 / EDGE-026: every backward, skipping, repeated or post-final move is rejected and changes nothing', async () => {
  // Allowed pairs: (confirmed → in_delivery), (in_delivery → closed). Every other (current, target) is rejected.
  for (const current of STATUSES) {
    for (const target of ['in_delivery', 'closed']) {
      if (ORDER_STATUS_STEPS[target] === current) continue;
      const db = makeDb([savedOrder(current)]);
      const response = await advance(await open(db), target);
      assert.equal(response.status, 409, `${current} → ${target}`);
      assert.deepEqual(await response.json(), { code: 'ORDER_STATUS_CHANGED' });
      assert.equal(db.state.orders[0].status, current);
      assert.equal(db.state.updates.length, 0);
    }
  }
  // Backward targets are not even expressible: confirmed and cancelled are not accepted targets.
  for (const status of ['confirmed', 'cancelled']) {
    const db = makeDb([savedOrder('in_delivery')]);
    const response = await advance(await open(db), status);
    assert.equal(response.status, 422);
    assert.deepEqual(await response.json(), { code: 'VALIDATION_FAILED', fields: [{ field: 'status', reason: 'INVALID_FORMAT' }] });
    assert.equal(db.state.orders[0].status, 'in_delivery');
  }
});

test('AC-095 / EDGE-024: a signed-in owner cannot change the status of their order', async () => {
  const db = makeDb();
  const request = await open(db);
  for (const status of ['in_delivery', 'closed']) {
    const response = await advance(request, status, { token: 'owner' });
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { code: 'NOT_FOUND' });
  }
  assert.equal(db.state.orders[0].status, 'confirmed');
});

test('US-030 another provider cannot advance the order (NOT_FOUND), nor an unknown or malformed id', async () => {
  const db = makeDb();
  const request = await open(db);
  assert.equal((await advance(request, 'in_delivery', { token: 'other' })).status, 404);
  assert.equal((await advance(request, 'in_delivery', { orderId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' })).status, 404);
  assert.equal((await advance(request, 'in_delivery', { orderId: 'not-a-uuid' })).status, 404);
  assert.equal(db.state.orders[0].status, 'confirmed');
});

test('US-030 a concurrent change between the read and the update returns ORDER_STATUS_CHANGED', async () => {
  const db = makeDb();
  const connect = db.connect.bind(db);
  db.connect = async () => {
    const client = await connect();
    const query = client.query;
    return { ...client, async query(text, params) {
      const result = await query(text, params);
      if (/FOR UPDATE OF po/.test(text)) db.state.orders[0].status = 'cancelled'; // the owner cancelled meanwhile
      return result;
    } };
  };
  const response = await advance(await open(db), 'in_delivery');
  assert.equal(response.status, 409);
  assert.deepEqual(await response.json(), { code: 'ORDER_STATUS_CHANGED' });
  assert.equal(db.state.orders[0].status, 'cancelled');
});

test('US-030 requires a session, the Origin header and the order_status switch', async () => {
  const request = await open();
  const anonymous = await request(`/api/provider/orders/${ORDER}/status`, { method: 'PUT', headers: J, body: JSON.stringify({ status: 'in_delivery' }) });
  assert.equal(anonymous.status, 401);
  const foreign = await request(`/api/provider/orders/${ORDER}/status`, { method: 'PUT', headers: { ...as('provider'), origin: 'https://evil.test' }, body: JSON.stringify({ status: 'in_delivery' }) });
  assert.equal(foreign.status, 403);
  for (const features of [[], ['orders']]) {
    const db = makeDb();
    const response = await advance(await open(db, features), 'in_delivery');
    assert.equal(response.status, 404, features.join(','));
    assert.deepEqual(await response.json(), { code: 'NOT_FOUND' });
    assert.equal(db.state.orders[0].status, 'confirmed');
  }
});

test('US-032 cancel control is available only for confirmed orders with its feature enabled', () => {
  for (const status of ['in_delivery', 'closed', 'cancelled']) {
    assert.equal(providerOrderCanCancel({ status }, ['order_cancel_provider']), false, status);
  }
  assert.equal(providerOrderCanCancel({ status: 'confirmed' }, []), false);
  assert.equal(providerOrderCanCancel({ status: 'confirmed' }, ['order_cancel_provider']), true);
});

test('AC-098: the provider cancels a confirmed order and the response exposes the cancelled order', async () => {
  const db = makeDb();
  const response = await cancelProvider(await open(db, ['orders', 'order_cancel_provider']));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    id: ORDER, product: { id: PRODUCT, name: 'Alimento' }, ownerName: 'Ana Dueña', quantity: 2,
    unitPriceCop: 45000, totalCop: 90000, deliveryAddress: 'Calle 1 # 2', status: 'cancelled',
    placedAt: '2026-11-29T18:30:00.000Z',
  });
  assert.equal(db.state.orders[0].status, 'cancelled');
  assert.deepEqual(db.state.updates, [{ target: 'cancelled', expected: 'confirmed', changedAt: new Date(NOW) }]);
});

test('AC-099 / BR-029 / EDGE-022: dispatched, closed or cancelled orders cannot be cancelled by the provider', async () => {
  for (const status of ['in_delivery', 'closed', 'cancelled']) {
    const db = makeDb([savedOrder(status)]);
    const response = await cancelProvider(await open(db, ['orders', 'order_cancel_provider']));
    assert.equal(response.status, 409, status);
    assert.deepEqual(await response.json(), { code: 'ORDER_STATUS_CHANGED' });
    assert.equal(db.state.orders[0].status, status);
    assert.equal(db.state.updates.length, 0);
  }
});

test('US-032 provider cancellation is scoped to the provider and has an independent feature switch', async () => {
  const db = makeDb();
  const request = await open(db, ['orders', 'order_cancel_provider']);
  for (const token of ['owner', 'other']) {
    const response = await cancelProvider(request, { token });
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { code: 'NOT_FOUND' });
  }
  for (const orderId of ['not-a-uuid', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb']) {
    const response = await cancelProvider(request, { orderId });
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { code: 'NOT_FOUND' });
  }
  const disabled = await cancelProvider(await open(makeDb(), ['orders']));
  assert.equal(disabled.status, 404);
  assert.deepEqual(await disabled.json(), { code: 'NOT_FOUND' });
  assert.equal(db.state.orders[0].status, 'confirmed');
});

test('US-032 requires an authenticated provider and same-origin request', async () => {
  const request = await open(makeDb(), ['orders', 'order_cancel_provider']);
  const anonymous = await request(`/api/provider/orders/${ORDER}/cancel`, { method: 'POST', headers: J });
  assert.equal(anonymous.status, 401);
  const foreign = await request(`/api/provider/orders/${ORDER}/cancel`, {
    method: 'POST', headers: { ...as('provider'), origin: 'https://evil.test' },
  });
  assert.equal(foreign.status, 403);
});

test('US-032 concurrent status change between read and update returns ORDER_STATUS_CHANGED', async () => {
  const db = makeDb();
  const connect = db.connect.bind(db);
  db.connect = async () => {
    const client = await connect();
    return {
      ...client,
      async query(text, params) {
        const result = await client.query(text, params);
        if (/FOR UPDATE OF po/.test(text)) db.state.orders[0].status = 'in_delivery';
        return result;
      },
    };
  };
  const response = await cancelProvider(await open(db, ['orders', 'order_cancel_provider']));
  assert.equal(response.status, 409);
  assert.deepEqual(await response.json(), { code: 'ORDER_STATUS_CHANGED' });
  assert.equal(db.state.orders[0].status, 'in_delivery');
});
