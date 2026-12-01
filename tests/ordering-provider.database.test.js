// US-028 against PostgreSQL: IF-030 lists the signed-in provider's orders (AC-072, AC-073), most
// recent first, including cancelled orders and orders of products removed after ordering (CR-P06-001).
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
const schema = `vetcare_provider_orders_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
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
    config: testConfig({ FEATURES: 'orders,order_cancel_owner' }),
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
  return { id, email, headers: { ...J, cookie: response.headers.get('set-cookie').split(';')[0] } };
}

const addProduct = async (providerId, name) => (await admin.query(
  `INSERT INTO offering (provider_id, provider_type, kind, name, price_cop, species, available)
   VALUES ($1, 'clinic', 'product', $2, 20000, 'dog', true) RETURNING id`, [providerId, name])).rows[0].id;
async function order(owner, productId, quantity, address) {
  const response = await app.request('/api/owner/orders', { method: 'POST', headers: owner.headers, body: JSON.stringify({ productId, quantity, deliveryAddress: address }) });
  assert.equal(response.status, 201);
  return (await response.json()).id;
}

test('AC-072 / AC-073: each provider sees only its orders, with the required fields, including removed products and cancelled orders', { skip }, async () => {
  const mine = await signUp('provider', 'Clínica Mía');
  const other = await signUp('provider', 'Clínica Otra');
  const ana = await signUp('owner', 'Ana Pedidos');
  const luis = await signUp('owner', 'Luis Pedidos');
  const collar = await addProduct(mine.id, 'Collar');
  const shampoo = await addProduct(mine.id, 'Champú');
  const foreign = await addProduct(other.id, 'Juguete');

  const first = await order(ana, collar, 2, 'Calle 1 # 2-3');
  const second = await order(luis, shampoo, 1, 'Carrera 4 # 5-6');
  const third = await order(ana, foreign, 3, 'Avenida 7');
  await admin.query(`UPDATE product_order SET placed_at = now() - interval '2 hours' WHERE id = $1`, [first]);
  // The owner cancels one order; the product of another is removed afterwards (P02-ASM-011, P02-ASM-012).
  assert.equal((await app.request(`/api/owner/orders/${second}/cancel`, { method: 'POST', headers: luis.headers })).status, 200);
  await admin.query('UPDATE offering SET removed_at = now() WHERE id = $1', [collar]);

  const response = await app.request('/api/provider/orders', { headers: mine.headers });
  assert.equal(response.status, 200);
  const { orders } = await response.json();
  assert.deepEqual(orders.map((item) => item.id), [second, first]); // most recent first; `third` is another provider's
  assert.deepEqual(orders[1], {
    id: first, product: { id: collar, name: 'Collar' }, ownerName: 'Ana Pedidos', quantity: 2,
    unitPriceCop: 20000, totalCop: 40000, deliveryAddress: 'Calle 1 # 2-3', status: 'confirmed', placedAt: orders[1].placedAt,
  });
  assert.equal(orders[0].status, 'cancelled');
  assert.equal(orders[0].ownerName, 'Luis Pedidos');
  for (const item of orders) {
    assert.equal(JSON.stringify(item).includes(ana.email) || JSON.stringify(item).includes(luis.email), false); // NFR-002
  }

  const otherList = await (await app.request('/api/provider/orders', { headers: other.headers })).json();
  assert.deepEqual(otherList.orders.map((item) => item.id), [third]);

  const owner = await app.request('/api/provider/orders', { headers: ana.headers });
  assert.equal(owner.status, 404);
});

test('US-028 a provider with no orders gets an empty list', { skip }, async () => {
  const lonely = await signUp('provider', 'Clínica Sin Pedidos');
  const response = await app.request('/api/provider/orders', { headers: lonely.headers });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { orders: [] });
});
