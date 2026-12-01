// US-030 against PostgreSQL: IF-031 moves an order forward one step at a time (AC-092 to AC-095;
// BR-023; EDGE-023, EDGE-024, EDGE-026), and the owner sees the new status through IF-029.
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
const schema = `vetcare_order_status_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const NOW = new Date('2026-11-30T15:00:00Z');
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
    config: testConfig({ FEATURES: 'orders,order_status,order_cancel_owner,order_cancel_provider' }),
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
  const provider = await signUp('provider', 'Clínica Status');
  const otherProvider = await signUp('provider', 'Otra Clínica');
  const owner = await signUp('owner', 'Ana Pedidos');
  const product = (await admin.query(
    `INSERT INTO offering (provider_id, provider_type, kind, name, price_cop, species, available)
     VALUES ($1, 'clinic', 'product', 'Arena para gato', 30000, 'cat', true) RETURNING id`,
    [provider.id],
  )).rows[0].id;
  fixture = { provider, otherProvider, owner, product };
  return fixture;
}

async function placeOrder() {
  const { owner, product } = await setup();
  const response = await app.request('/api/owner/orders', { method: 'POST', headers: owner.headers, body: JSON.stringify({ productId: product, quantity: 2, deliveryAddress: 'Carrera 5 # 6-7' }) });
  assert.equal(response.status, 201);
  return (await response.json()).id;
}

const advance = (headers, orderId, status) =>
  app.request(`/api/provider/orders/${orderId}/status`, { method: 'PUT', headers, body: JSON.stringify({ status }) });
const cancelProvider = (headers, orderId) =>
  app.request(`/api/provider/orders/${orderId}/cancel`, { method: 'POST', headers });
const stored = async (orderId) => (await admin.query('SELECT status, status_changed_at FROM product_order WHERE id = $1', [orderId])).rows[0];
const ownerSees = async (orderId) => {
  const { owner } = await setup();
  const list = await (await app.request('/api/owner/orders', { headers: owner.headers })).json();
  return list.orders.find((item) => item.id === orderId)?.status;
};

test('AC-092 then AC-093: confirmed → in_delivery → closed, and the owner sees each new status', { skip }, async () => {
  const { provider, product } = await setup();
  const orderId = await placeOrder();
  assert.equal(await ownerSees(orderId), 'confirmed');

  const dispatched = await advance(provider.headers, orderId, 'in_delivery');
  assert.equal(dispatched.status, 200);
  const body = await dispatched.json();
  assert.deepEqual(body, {
    id: orderId, product: { id: product, name: 'Arena para gato' }, ownerName: 'Ana Pedidos', quantity: 2,
    unitPriceCop: 30000, totalCop: 60000, deliveryAddress: 'Carrera 5 # 6-7', status: 'in_delivery', placedAt: body.placedAt,
  });
  const afterDispatch = await stored(orderId);
  assert.equal(afterDispatch.status, 'in_delivery');
  assert.equal(afterDispatch.status_changed_at.toISOString(), NOW.toISOString());
  assert.equal(await ownerSees(orderId), 'in_delivery');

  const delivered = await advance(provider.headers, orderId, 'closed');
  assert.equal(delivered.status, 200);
  assert.equal((await delivered.json()).status, 'closed');
  assert.equal((await stored(orderId)).status, 'closed');
  assert.equal(await ownerSees(orderId), 'closed');
});

test('AC-094 / EDGE-023: skipping, repeating or moving back is rejected', { skip }, async () => {
  const { provider } = await setup();
  const orderId = await placeOrder();
  let response = await advance(provider.headers, orderId, 'closed'); // skip from confirmed
  assert.equal(response.status, 409);
  assert.deepEqual(await response.json(), { code: 'ORDER_STATUS_CHANGED' });
  assert.equal((await stored(orderId)).status, 'confirmed');

  assert.equal((await advance(provider.headers, orderId, 'in_delivery')).status, 200);
  response = await advance(provider.headers, orderId, 'in_delivery'); // repeat
  assert.equal(response.status, 409);
  response = await advance(provider.headers, orderId, 'confirmed'); // back
  assert.equal(response.status, 422);
  assert.equal((await stored(orderId)).status, 'in_delivery');

  assert.equal((await advance(provider.headers, orderId, 'closed')).status, 200);
  for (const status of ['in_delivery', 'closed']) assert.equal((await advance(provider.headers, orderId, status)).status, 409);
  assert.equal((await stored(orderId)).status, 'closed');
});

test('EDGE-026: a cancelled order cannot be advanced', { skip }, async () => {
  const { provider, owner } = await setup();
  const orderId = await placeOrder();
  assert.equal((await app.request(`/api/owner/orders/${orderId}/cancel`, { method: 'POST', headers: owner.headers })).status, 200);
  for (const status of ['in_delivery', 'closed']) {
    const response = await advance(provider.headers, orderId, status);
    assert.equal(response.status, 409);
    assert.deepEqual(await response.json(), { code: 'ORDER_STATUS_CHANGED' });
  }
  assert.equal((await stored(orderId)).status, 'cancelled');
});

test('AC-098: provider cancellation is persisted and visible in both order lists', { skip }, async () => {
  const { provider, owner, product } = await setup();
  const orderId = await placeOrder();
  const response = await cancelProvider(provider.headers, orderId);
  assert.equal(response.status, 200);
  const { placedAt, ...cancelledOrder } = await response.json();
  assert.deepEqual(cancelledOrder, {
    id: orderId, product: { id: product, name: 'Arena para gato' }, ownerName: 'Ana Pedidos', quantity: 2,
    unitPriceCop: 30000, totalCop: 60000, deliveryAddress: 'Carrera 5 # 6-7', status: 'cancelled',
  });
  assert.equal(Number.isNaN(Date.parse(placedAt)), false);
  const persisted = await stored(orderId);
  assert.equal(persisted.status, 'cancelled');
  assert.equal(persisted.status_changed_at.toISOString(), NOW.toISOString());
  assert.equal(await ownerSees(orderId), 'cancelled');
  const providerOrders = await (await app.request('/api/provider/orders', { headers: provider.headers })).json();
  assert.equal(providerOrders.orders.find((item) => item.id === orderId).status, 'cancelled');
});

test('AC-099 / EDGE-022: provider cannot cancel a dispatched or closed order', { skip }, async () => {
  const { provider } = await setup();
  for (const status of ['in_delivery', 'closed']) {
    const orderId = await placeOrder();
    if (status === 'closed') assert.equal((await advance(provider.headers, orderId, 'in_delivery')).status, 200);
    assert.equal((await advance(provider.headers, orderId, status === 'closed' ? 'closed' : 'in_delivery')).status, 200);
    const response = await cancelProvider(provider.headers, orderId);
    assert.equal(response.status, 409, status);
    assert.deepEqual(await response.json(), { code: 'ORDER_STATUS_CHANGED' });
    assert.equal((await stored(orderId)).status, status);
  }
});

test('US-032 provider cannot cancel another provider order or an owner order', { skip }, async () => {
  const { provider, otherProvider, owner } = await setup();
  const orderId = await placeOrder();
  for (const headers of [otherProvider.headers, owner.headers]) {
    const response = await cancelProvider(headers, orderId);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { code: 'NOT_FOUND' });
  }
  assert.equal((await stored(orderId)).status, 'confirmed');
});

test('US-032 provider cancellation racing a dispatch has exactly one winner', { skip }, async () => {
  const { provider } = await setup();
  const orderId = await placeOrder();
  const [dispatched, cancelled] = await Promise.all([
    advance(provider.headers, orderId, 'in_delivery'),
    cancelProvider(provider.headers, orderId),
  ]);
  assert.deepEqual([dispatched.status, cancelled.status].sort(), [200, 409]);
  assert.equal((await stored(orderId)).status, dispatched.status === 200 ? 'in_delivery' : 'cancelled');
});

test('AC-095 / EDGE-024: the owner cannot change the status; another provider cannot either', { skip }, async () => {
  const { owner, otherProvider } = await setup();
  const orderId = await placeOrder();
  for (const headers of [owner.headers, otherProvider.headers]) {
    const response = await advance(headers, orderId, 'in_delivery');
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { code: 'NOT_FOUND' });
  }
  assert.equal((await stored(orderId)).status, 'confirmed');
});

test('US-030 concurrent dispatch requests: exactly one succeeds (row lock + conditional update)', { skip }, async () => {
  const { provider } = await setup();
  const orderId = await placeOrder();
  const results = await Promise.all([1, 2, 3].map(() => advance(provider.headers, orderId, 'in_delivery')));
  assert.deepEqual(results.map((item) => item.status).sort(), [200, 409, 409]);
  assert.equal((await stored(orderId)).status, 'in_delivery');
});

test('US-030 dispatch racing an owner cancellation: exactly one wins and the final status matches it', { skip }, async () => {
  const { provider, owner } = await setup();
  const orderId = await placeOrder();
  const [dispatch, cancel] = await Promise.all([
    advance(provider.headers, orderId, 'in_delivery'),
    app.request(`/api/owner/orders/${orderId}/cancel`, { method: 'POST', headers: owner.headers }),
  ]);
  assert.deepEqual([dispatch.status, cancel.status].sort(), [200, 409]);
  assert.equal((await stored(orderId)).status, dispatch.status === 200 ? 'in_delivery' : 'cancelled');
});

test('US-030 a malformed or unknown order id answers NOT_FOUND, never a database error', { skip }, async () => {
  const { provider } = await setup();
  for (const id of ['not-a-uuid', '123', `${randomUUID()}`]) {
    const response = await advance(provider.headers, id, 'in_delivery');
    assert.equal(response.status, 404, id);
    assert.deepEqual(await response.json(), { code: 'NOT_FOUND' });
  }
});
