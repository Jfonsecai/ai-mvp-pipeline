// US-031 against PostgreSQL: IF-032 cancelOwnOrder (AC-096, AC-097; BR-029; EDGE-022; FR-036).
// The owner cancels only their own order while it is Confirmed; the provider sees it as cancelled (P02-ASM-011).
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { createApp } from '../src/application.js';
import { migrate } from '../src/db/migrator.js';
import { createIdentityRouter } from '../src/modules/identity/sign-up.js';
import { createOrderingRouter } from '../src/modules/ordering/ordering.js';
import { fixedClock, startApp, testConfig } from './helpers.js';

const url = process.env.TEST_DATABASE_URL;
const skip = url ? false : 'TEST_DATABASE_URL is not set (database test NOT_RUN)';
const schema = `vetcare_order_cancel_owner_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const NOW = new Date('2026-12-01T15:00:00Z');
const J = { origin: 'https://vetcare.test', 'content-type': 'application/json' };
let admin;
let pool;
let app;

before(async () => {
  if (skip) return;
  admin = new pg.Client({ connectionString: url });
  await admin.connect();
  await admin.query(`CREATE SCHEMA ${schema}`);
  await admin.query(`SET search_path TO ${schema}`);
  await migrate(admin, migrationsDir);
  pool = new pg.Pool({ connectionString: url, options: `-c search_path=${schema}`, max: 4 });
  app = await startApp(createApp({
    config: testConfig({ FEATURES: 'orders,order_status,order_cancel_owner' }),
    db: pool,
    clock: fixedClock(NOW),
    modules: [{ createRouter: createIdentityRouter }, { createRouter: createOrderingRouter }],
  }));
});

after(async () => {
  if (skip) return;
  await app.close();
  await pool.end();
  await admin.query('SET search_path TO public');
  await admin.query(`DROP SCHEMA ${schema} CASCADE`);
  await admin.end();
});

async function signUp(kind, name) {
  const email = `${randomUUID()}@example.test`;
  const body = kind === 'provider'
    ? { name, email, password: 'a-long-password', providerType: 'clinic', address: 'Calle 10' }
    : { name, email, password: 'a-long-password', pet: { name: `${name}'s pet`, species: 'cat', breed: 'Mix', ageYears: 2 } };
  const response = await app.request(`/api/auth/sign-up/${kind}`, { method: 'POST', headers: J, body: JSON.stringify(body) });
  assert.equal(response.status, 201);
  const cookie = response.headers.get('set-cookie').split(';')[0];
  const id = (await admin.query('SELECT id FROM account WHERE email = $1 AND account_type = $2', [email, kind])).rows[0].id;
  return { id, headers: { cookie, ...J } };
}

let fixture;
async function setup() {
  if (fixture) return fixture;
  const provider = await signUp('provider', 'Clínica Cancelaciones');
  const owner = await signUp('owner', 'Ana Dueña');
  const otherOwner = await signUp('owner', 'Luis Otro');
  const product = (await admin.query(
    `INSERT INTO offering (provider_id, provider_type, kind, name, price_cop, species, available)
     VALUES ($1, 'clinic', 'product', 'Collar antipulgas', 25000, 'dog', true) RETURNING id`,
    [provider.id],
  )).rows[0].id;
  fixture = { provider, owner, otherOwner, product };
  return fixture;
}

async function placeOrder(who = 'owner') {
  const fx = await setup();
  const response = await app.request('/api/owner/orders', { method: 'POST', headers: fx[who].headers, body: JSON.stringify({ productId: fx.product, quantity: 3, deliveryAddress: 'Calle 9 # 8-7' }) });
  assert.equal(response.status, 201);
  return (await response.json()).id;
}

const cancel = (headers, orderId) => app.request(`/api/owner/orders/${orderId}/cancel`, { method: 'POST', headers });
const stored = async (orderId) => (await admin.query('SELECT status, status_changed_at FROM product_order WHERE id = $1', [orderId])).rows[0];
const setStatus = (orderId, status) => admin.query('UPDATE product_order SET status = $2 WHERE id = $1', [orderId, status]);

test('AC-096: a confirmed order is cancelled, persisted, and shown as cancelled to owner and provider', { skip }, async () => {
  const { owner, provider, product } = await setup();
  const orderId = await placeOrder();
  const response = await cancel(owner.headers, orderId);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body, {
    id: orderId, product: { id: product, name: 'Collar antipulgas' },
    provider: { id: provider.id, name: 'Clínica Cancelaciones', type: 'clinic', contactPhone: null },
    quantity: 3, unitPriceCop: 25000, totalCop: 75000, deliveryAddress: 'Calle 9 # 8-7', status: 'cancelled', placedAt: body.placedAt,
  });
  const row = await stored(orderId);
  assert.equal(row.status, 'cancelled');
  assert.equal(row.status_changed_at.toISOString(), NOW.toISOString());

  const ownerList = await (await app.request('/api/owner/orders', { headers: owner.headers })).json();
  assert.equal(ownerList.orders.find((item) => item.id === orderId).status, 'cancelled');
  const providerList = await (await app.request('/api/provider/orders', { headers: provider.headers })).json();
  const seen = providerList.orders.find((item) => item.id === orderId);
  assert.equal(seen.status, 'cancelled');
  assert.equal(seen.ownerName, 'Ana Dueña');
});

test('AC-097 / EDGE-022: dispatched, closed and already-cancelled orders cannot be cancelled and stay unchanged', { skip }, async () => {
  const { owner } = await setup();
  for (const status of ['in_delivery', 'closed', 'cancelled']) {
    const orderId = await placeOrder();
    await setStatus(orderId, status);
    const before = await stored(orderId);
    const response = await cancel(owner.headers, orderId);
    assert.equal(response.status, 409, status);
    assert.deepEqual(await response.json(), { code: 'ORDER_STATUS_CHANGED' });
    const after = await stored(orderId);
    assert.equal(after.status, status);
    assert.equal(after.status_changed_at?.toISOString() ?? null, before.status_changed_at?.toISOString() ?? null);
  }
});

test('US-031 an owner cannot cancel another owner order, a provider cannot use the owner route, anonymous is refused', { skip }, async () => {
  const { owner, otherOwner, provider } = await setup();
  const orderId = await placeOrder();
  assert.equal((await cancel(otherOwner.headers, orderId)).status, 404);
  assert.equal((await cancel(provider.headers, orderId)).status, 404);
  assert.equal((await cancel(J, orderId)).status, 401);
  assert.equal((await stored(orderId)).status, 'confirmed');
  assert.equal((await cancel(owner.headers, orderId)).status, 200);
});

test('US-031 cancelling twice: the second call is rejected and nothing changes', { skip }, async () => {
  const { owner } = await setup();
  const orderId = await placeOrder();
  assert.equal((await cancel(owner.headers, orderId)).status, 200);
  const first = await stored(orderId);
  const second = await cancel(owner.headers, orderId);
  assert.equal(second.status, 409);
  assert.equal((await stored(orderId)).status_changed_at.toISOString(), first.status_changed_at.toISOString());
});

test('US-031 concurrent cancellations: exactly one succeeds (row lock + conditional update)', { skip }, async () => {
  const { owner } = await setup();
  const orderId = await placeOrder();
  const results = await Promise.all([1, 2, 3, 4].map(() => cancel(owner.headers, orderId)));
  const statuses = results.map((r) => r.status).sort();
  assert.deepEqual(statuses, [200, 409, 409, 409]);
  assert.equal((await stored(orderId)).status, 'cancelled');
});

test('US-031 cancellation racing a dispatch has exactly one winner and the stored status matches it', { skip }, async () => {
  const { owner, provider } = await setup();
  for (let i = 0; i < 4; i += 1) {
    const orderId = await placeOrder();
    const [cancelled, dispatched] = await Promise.all([
      cancel(owner.headers, orderId),
      app.request(`/api/provider/orders/${orderId}/status`, { method: 'PUT', headers: provider.headers, body: JSON.stringify({ status: 'in_delivery' }) }),
    ]);
    assert.deepEqual([cancelled.status, dispatched.status].sort(), [200, 409]);
    assert.equal((await stored(orderId)).status, cancelled.status === 200 ? 'cancelled' : 'in_delivery');
  }
});

test('US-031 a malformed or unknown order id answers NOT_FOUND, never a database error', { skip }, async () => {
  const { owner } = await setup();
  for (const id of ['not-a-uuid', randomUUID(), '00000000-0000-0000-0000-000000000000']) {
    const response = await cancel(owner.headers, id);
    assert.equal(response.status, 404, id);
    assert.deepEqual(await response.json(), { code: 'NOT_FOUND' });
  }
});

test('US-031 / AC-085: cancelling an order whose product was removed later still works and the order stays listed', { skip }, async () => {
  const { owner, product } = await setup();
  const orderId = await placeOrder();
  await admin.query('UPDATE offering SET removed_at = $2 WHERE id = $1', [product, NOW]);
  try {
    const response = await cancel(owner.headers, orderId);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).status, 'cancelled');
    const list = await (await app.request('/api/owner/orders', { headers: owner.headers })).json();
    assert.equal(list.orders.find((item) => item.id === orderId).status, 'cancelled');
  } finally {
    await admin.query('UPDATE offering SET removed_at = NULL WHERE id = $1', [product]);
  }
});

test('US-031 the owner route is hidden when its feature switch is off', { skip }, async () => {
  const { owner } = await setup();
  const orderId = await placeOrder();
  const off = await startApp(createApp({
    config: testConfig({ FEATURES: 'orders' }),
    db: pool,
    clock: fixedClock(NOW),
    modules: [{ createRouter: createIdentityRouter }, { createRouter: createOrderingRouter }],
  }));
  try {
    const response = await off.request(`/api/owner/orders/${orderId}/cancel`, { method: 'POST', headers: owner.headers });
    assert.equal(response.status, 404);
    assert.equal((await stored(orderId)).status, 'confirmed');
  } finally {
    await off.close();
  }
});
