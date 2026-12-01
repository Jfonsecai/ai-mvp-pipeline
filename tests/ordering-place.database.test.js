// US-027 against PostgreSQL (added by the P06.4 re-validation, 2026-11-30): placing an order
// (AC-069, AC-070, AC-071, AC-089, AC-110; BR-019 to BR-023, BR-030), including the provider's view
// of the new order through IF-030 (US-028), which V1 could not check.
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
const schema = `vetcare_place_order_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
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
  pool = new pg.Pool({ connectionString: url, options: `-c search_path=${schema}`, max: 3 });
  app = await startApp(createApp({
    config: testConfig({ FEATURES: 'orders' }),
    db: pool,
    clock: fixedClock('2026-11-30T15:00:00Z'),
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
    : { name, email, password: 'a-long-password', pet: { name: 'Mishi', species: 'cat', breed: 'Mix', ageYears: 2 } };
  const response = await app.request(`/api/auth/sign-up/${kind}`, { method: 'POST', headers: J, body: JSON.stringify(body) });
  assert.equal(response.status, 201);
  const id = (await admin.query('SELECT id FROM account WHERE email = $1 AND account_type = $2', [email, kind])).rows[0].id;
  return { id, headers: { ...J, cookie: response.headers.get('set-cookie').split(';')[0] } };
}

let world;
async function setup() {
  if (world) return world;
  const provider = await signUp('provider', 'Clínica Pedidos');
  const other = await signUp('provider', 'Clínica Ajena');
  const owner = await signUp('owner', 'Ana Compradora');
  const product = async (name, { available = true } = {}) => (await admin.query(
    `INSERT INTO offering (provider_id, provider_type, kind, name, price_cop, species, available)
     VALUES ($1, 'clinic', 'product', $2, 23500, 'cat', $3) RETURNING id`, [provider.id, name, available])).rows[0].id;
  world = { provider, other, owner, product };
  return world;
}
const place = (owner, body) => app.request('/api/owner/orders', { method: 'POST', headers: owner.headers, body: JSON.stringify(body) });
const count = async () => (await admin.query('SELECT count(*)::int AS n FROM product_order')).rows[0].n;

test('AC-069: the order is stored as confirmed with the captured price, and both the owner and the provider see it', { skip }, async () => {
  const { provider, other, owner, product } = await setup();
  const arena = await product('Arena');
  const context = await (await app.request(`/api/products/${arena}/order-context`, { headers: owner.headers })).json();
  assert.equal(context.product.priceCop, 23500); // the form computes the total from this price before ordering

  const response = await place(owner, { productId: arena, quantity: 3, deliveryAddress: 'Calle 45 # 12-30' });
  assert.equal(response.status, 201);
  const created = await response.json();
  assert.equal(created.status, 'confirmed');
  assert.equal(created.totalCop, 70500);
  const row = (await admin.query('SELECT status, unit_price_cop, total_cop, quantity, owner_id, provider_id FROM product_order WHERE id = $1', [created.id])).rows[0];
  assert.deepEqual({ ...row, total_cop: Number(row.total_cop) }, { status: 'confirmed', unit_price_cop: 23500, total_cop: 70500, quantity: 3, owner_id: owner.id, provider_id: provider.id });

  // The price is captured: a later price change does not alter the order (BR-022).
  await admin.query('UPDATE offering SET price_cop = 99999 WHERE id = $1', [arena]);

  const ownerList = await (await app.request('/api/owner/orders', { headers: owner.headers })).json();
  const ownerView = ownerList.orders.find((item) => item.id === created.id);
  assert.equal(ownerView.status, 'confirmed');
  assert.equal(ownerView.totalCop, 70500);

  const providerList = await (await app.request('/api/provider/orders', { headers: provider.headers })).json();
  assert.deepEqual(providerList.orders.find((item) => item.id === created.id), {
    id: created.id, product: { id: arena, name: 'Arena' }, ownerName: 'Ana Compradora', quantity: 3,
    unitPriceCop: 23500, totalCop: 70500, deliveryAddress: 'Calle 45 # 12-30', status: 'confirmed', placedAt: created.placedAt,
  });
  const otherList = await (await app.request('/api/provider/orders', { headers: other.headers })).json();
  assert.equal(otherList.orders.some((item) => item.id === created.id), false);
});

test('AC-070 / EDGE-018: no delivery address, no order', { skip }, async () => {
  const { owner, product } = await setup();
  const id = await product('Collar');
  const before = await count();
  for (const deliveryAddress of [undefined, '', '   ']) {
    const response = await place(owner, { productId: id, quantity: 1, ...(deliveryAddress === undefined ? {} : { deliveryAddress }) });
    assert.equal(response.status, 422);
    assert.deepEqual(await response.json(), { code: 'VALIDATION_FAILED', fields: [{ field: 'deliveryAddress', reason: 'REQUIRED' }] });
  }
  assert.equal(await count(), before);
});

test('AC-110 / EDGE-029: quantity outside 1–99 or not whole, no order', { skip }, async () => {
  const { owner, product } = await setup();
  const id = await product('Champú');
  const before = await count();
  for (const [quantity, reason] of [[0, 'OUT_OF_RANGE'], [100, 'OUT_OF_RANGE'], [-1, 'OUT_OF_RANGE'], [1.5, 'INVALID_FORMAT'], ['2', 'INVALID_FORMAT']]) {
    const response = await place(owner, { productId: id, quantity, deliveryAddress: 'Calle 1' });
    assert.equal(response.status, 422, String(quantity));
    assert.deepEqual((await response.json()).fields, [{ field: 'quantity', reason }]);
  }
  for (const quantity of [1, 99]) assert.equal((await place(owner, { productId: id, quantity, deliveryAddress: 'Calle 1' })).status, 201);
  assert.equal(await count(), before + 2);
});

test('AC-071: an owner with no registered pets can order', { skip }, async () => {
  const { product } = await setup();
  const owner = await signUp('owner', 'Sin Mascotas');
  await admin.query('UPDATE pet SET removed_at = now() WHERE owner_id = $1', [owner.id]);
  assert.equal((await admin.query('SELECT count(*)::int AS n FROM pet WHERE owner_id = $1 AND removed_at IS NULL', [owner.id])).rows[0].n, 0);
  const response = await place(owner, { productId: await product('Juguete'), quantity: 1, deliveryAddress: 'Calle 2' });
  assert.equal(response.status, 201);
});

test('AC-089 / EDGE-021 / BR-030: a not-available or removed product cannot be ordered', { skip }, async () => {
  const { owner, product } = await setup();
  const unavailable = await product('Agotado', { available: false });
  const removed = await product('Retirado');
  await admin.query('UPDATE offering SET removed_at = now() WHERE id = $1', [removed]);
  const before = await count();
  for (const id of [unavailable, removed, randomUUID()]) {
    const response = await place(owner, { productId: id, quantity: 1, deliveryAddress: 'Calle 3' });
    assert.equal(response.status, 409);
    assert.deepEqual(await response.json(), { code: 'PRODUCT_UNAVAILABLE' });
  }
  assert.equal(await count(), before);
});

test('US-027 an order waits for a concurrent "not available" change and is then refused (row lock, BR-030)', { skip }, async () => {
  const { owner, product } = await setup();
  const id = await product('Carrera');
  const providerTx = new pg.Client({ connectionString: url, options: `-c search_path=${schema}` });
  await providerTx.connect();
  try {
    await providerTx.query('BEGIN');
    await providerTx.query('UPDATE offering SET available = false WHERE id = $1', [id]); // holds the row, not committed yet
    const pending = place(owner, { productId: id, quantity: 1, deliveryAddress: 'Calle 4' });
    await new Promise((resolve) => setTimeout(resolve, 300));
    await providerTx.query('COMMIT');
    const response = await pending;
    assert.equal(response.status, 409);
    assert.deepEqual(await response.json(), { code: 'PRODUCT_UNAVAILABLE' });
    assert.equal((await admin.query('SELECT count(*)::int AS n FROM product_order WHERE product_id = $1', [id])).rows[0].n, 0);
  } finally {
    await providerTx.end();
  }
});
