// P07.1 (iteration 3) — Access control, switches and input robustness of the ordering package.
// Real composed application on a real PostgreSQL schema. Expected behavior: ADR-017 (feature switches),
// ARCHITECTURE_V5 §15.1 (production default: every ordering switch off), NFR-002 (no contact data of the
// other party), CTR-001 outcomes (404 for operations that do not exist for the caller, 401 without a session,
// 403 for a foreign origin, 422 for invalid input). Test ids: TEST-SEC-3nn.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHarness, SKIP } from '../support/harness.js';
import { loadConfig } from '../../../../src/shared/config.js';

let on;       // every ordering switch on
let off;      // no switch
let w;
const ALL = 'stock,orders,order_status,order_cancel_owner,order_cancel_provider';

before(async () => {
  if (SKIP) return;
  on = await createHarness({ config: { FEATURES: ALL } });
  off = await createHarness({ config: { FEATURES: '' } });
  const provider = await on.setupProvider('clinic', { name: 'Clínica Seguridad' });
  const other = await on.setupProvider('independent', { name: 'Dr. Ajeno' });
  const product = await on.publishProduct(provider, { name: 'Producto seguro', priceCop: 40000 });
  const ana = await on.signUpOwner({ name: 'Ana Segura' });
  const luis = await on.signUpOwner({ name: 'Luis Ajeno' });
  const order = (await on.request('POST', '/api/owner/orders', { session: ana, body: { productId: product.id, quantity: 1, deliveryAddress: 'Calle 1' } })).body;
  w = { provider, other, product, ana, luis, order };
});
after(async () => {
  if (on) await on.close();
  if (off) await off.close();
});

const ID = '11111111-1111-4111-8111-111111111111';
const routes = (orderId = ID) => [
  ['owner', 'GET', '/api/owner/orders'],
  ['owner', 'GET', `/api/products/${ID}/order-context`],
  ['owner', 'POST', '/api/owner/orders', { productId: ID, quantity: 1, deliveryAddress: 'Calle 1' }],
  ['owner', 'POST', `/api/owner/orders/${orderId}/cancel`],
  ['provider', 'GET', '/api/provider/orders'],
  ['provider', 'PUT', `/api/provider/orders/${orderId}/status`, { status: 'in_delivery' }],
  ['provider', 'POST', `/api/provider/orders/${orderId}/cancel`],
  ['provider', 'PUT', `/api/provider/products/${ID}/availability`, { available: false }],
];

describe('feature switches (ADR-017)', { skip: SKIP }, () => {
  test('TEST-SEC-301 with every switch off, every ordering operation answers 404 NOT_FOUND to its own role and changes nothing', async () => {
    const ana = await off.signUpOwner();
    const clinic = await off.setupProvider('clinic');
    for (const [role, method, path, body] of routes()) {
      const r = await off.request(method, path, { session: role === 'owner' ? ana : clinic, body });
      assert.equal(r.status, 404, `${method} ${path}: ${r.text}`);
      assert.deepEqual(r.body, { code: 'NOT_FOUND' });
    }
    const count = (await off.admin.query('SELECT count(*) FROM product_order')).rows[0].count;
    assert.equal(Number(count), 0);
  });

  test('TEST-SEC-302 each switch controls only its own operations', async () => {
    const cases = [
      ['orders', [['owner', 'GET', '/api/owner/orders'], ['provider', 'GET', '/api/provider/orders']]],
      ['order_status', [['provider', 'PUT', '/api/provider/orders/{id}/status', { status: 'in_delivery' }]]],
      ['order_cancel_owner', [['owner', 'POST', '/api/owner/orders/{id}/cancel']]],
      ['order_cancel_provider', [['provider', 'POST', '/api/provider/orders/{id}/cancel']]],
      ['stock', [['provider', 'PUT', '/api/provider/products/{pid}/availability', { available: false }]]],
    ];
    for (const [feature, operations] of cases) {
      const h = await createHarness({ config: { FEATURES: feature } });
      try {
        const clinic = await h.setupProvider('clinic');
        const product = await h.publishProduct(clinic, { name: 'Interruptor' });
        const ana = await h.signUpOwner();
        // Create an order directly: placing orders needs `orders`, which this loop deliberately does not enable.
        const row = await h.admin.query(
          `INSERT INTO product_order (owner_id, product_id, provider_id, quantity, unit_price_cop, delivery_address)
           VALUES ($1, $2, $3, 1, 90000, 'Calle 1') RETURNING id`, [ana.id, product.id, clinic.id]);
        const id = row.rows[0].id;
        for (const [role, method, path, body] of operations) {
          const r = await h.request(method, path.replace('{id}', id).replace('{pid}', product.id), { session: role === 'owner' ? ana : clinic, body });
          assert.notEqual(r.status, 404, `${feature} on: ${method} ${path} must exist (${r.status} ${r.text})`);
        }
        const others = cases.filter(([f]) => f !== feature && f !== 'orders').flatMap(([, ops]) => ops);
        for (const [role, method, path, body] of others) {
          const r = await h.request(method, path.replace('{id}', id).replace('{pid}', product.id), { session: role === 'owner' ? ana : clinic, body });
          assert.equal(r.status, 404, `${feature} only: ${method} ${path} must stay hidden (${r.status})`);
        }
      } finally {
        await h.close();
      }
    }
  });

  // Changed at P08 (2026-12-01) with the team decision PRIOR-013, and again on 2026-12-02: the production lock
  // was lifted on purpose, and an UNSET FEATURES in production now means all five on (so releasing the code is
  // enough). What must still hold: an explicit list or an empty value wins (kill switch), outside production
  // unset means none, and a misspelled switch is refused instead of silently leaving a slice off.
  test('TEST-SEC-303 ARCHITECTURE_V5 §15.1, PRIOR-013: in production each ordering switch can be set, unset FEATURES means all on, empty means none', () => {
    const base = { NODE_ENV: 'production', APP_ORIGIN: 'https://vetcare.example' };
    for (const feature of ['stock', 'orders', 'order_status', 'order_cancel_owner', 'order_cancel_provider']) {
      assert.deepEqual([...loadConfig({ ...base, FEATURES: feature }).features], [feature], feature);
    }
    assert.throws(() => loadConfig({ ...base, FEATURES: 'order' }), /unknown switch/);
    assert.deepEqual([...loadConfig({ ...base, FEATURES: '' }).features], []);
    assert.deepEqual([...loadConfig(base).features].sort(), ALL.split(',').sort());
    assert.deepEqual([...loadConfig({ NODE_ENV: 'development', APP_ORIGIN: 'http://localhost:5173' }).features], []);
    assert.deepEqual([...loadConfig({ NODE_ENV: 'development', APP_ORIGIN: 'http://localhost:5173', FEATURES: ALL }).features].sort(), ALL.split(',').sort());
  });

  test('TEST-SEC-304 the session lists exactly the enabled switches (the client renders from it)', async () => {
    const me = await on.request('GET', '/api/session', { session: w.ana });
    assert.equal(me.status, 200, me.text);
    assert.deepEqual([...me.body.features].sort(), ALL.split(',').sort());
    const ana = await off.signUpOwner();
    assert.deepEqual((await off.request('GET', '/api/session', { session: ana })).body.features, []);
  });
});

describe('authentication, role and origin', { skip: SKIP }, () => {
  test('TEST-SEC-310 without a session every ordering operation answers 401 UNAUTHENTICATED', async () => {
    for (const [, method, path, body] of routes(w.order.id)) {
      const r = await on.request(method, path.replace(ID, w.product.id), { body });
      assert.equal(r.status, 401, `${method} ${path}: ${r.text}`);
      assert.deepEqual(r.body, { code: 'UNAUTHENTICATED' });
    }
  });

  test('TEST-SEC-311 an operation of the other role answers 404, as if it did not exist', async () => {
    for (const [role, method, path, body] of routes(w.order.id)) {
      const wrong = role === 'owner' ? w.provider : w.ana;
      const r = await on.request(method, path.replace(ID, w.product.id), { session: wrong, body });
      assert.equal(r.status, 404, `${method} ${path} as the wrong role: ${r.status} ${r.text}`);
    }
    const stored = (await on.admin.query('SELECT status FROM product_order WHERE id = $1', [w.order.id])).rows[0].status;
    assert.equal(stored, 'confirmed');
  });

  test('TEST-SEC-312 CR-021: state-changing ordering requests from a foreign or missing origin are refused with 403 and change nothing', async () => {
    const attempts = [
      ['POST', '/api/owner/orders', { productId: w.product.id, quantity: 1, deliveryAddress: 'Calle 9' }, w.ana],
      ['POST', `/api/owner/orders/${w.order.id}/cancel`, undefined, w.ana],
      ['PUT', `/api/provider/orders/${w.order.id}/status`, { status: 'in_delivery' }, w.provider],
      ['POST', `/api/provider/orders/${w.order.id}/cancel`, undefined, w.provider],
      ['PUT', `/api/provider/products/${w.product.id}/availability`, { available: false }, w.provider],
    ];
    for (const [method, path, body, session] of attempts) {
      for (const origin of ['https://evil.example', 'null']) {
        const r = await on.request(method, path, { session, body, headers: { origin } });
        assert.equal(r.status, 403, `${method} ${path} with origin ${origin}: ${r.text}`);
        assert.deepEqual(r.body, { code: 'FORBIDDEN_ORIGIN' });
      }
    }
    const row = (await on.admin.query('SELECT status FROM product_order WHERE id = $1', [w.order.id])).rows[0];
    assert.equal(row.status, 'confirmed');
    assert.equal(Number((await on.admin.query('SELECT count(*) FROM product_order WHERE owner_id = $1', [w.ana.id])).rows[0].count), 1);
    assert.equal((await on.admin.query('SELECT available FROM offering WHERE id = $1', [w.product.id])).rows[0].available, true);
  });

  test('TEST-SEC-313 a signed-out session cannot be replayed on the ordering routes', async () => {
    const ana = await on.signUpOwner();
    assert.equal((await on.request('GET', '/api/owner/orders', { session: ana })).status, 200);
    assert.equal((await on.request('POST', '/api/auth/sign-out', { session: ana })).status < 300, true);
    assert.equal((await on.request('GET', '/api/owner/orders', { session: ana })).status, 401);
  });
});

describe('object-level access (no cross-account reads or writes)', { skip: SKIP }, () => {
  test('TEST-SEC-320 another owner and another provider can neither read, cancel nor advance the order, and learn nothing', async () => {
    const reads = [
      (await on.request('GET', '/api/owner/orders', { session: w.luis })).text,
      (await on.request('GET', '/api/provider/orders', { session: w.other })).text,
    ];
    for (const text of reads) assert.ok(!text.includes(w.order.id), 'the order id never leaks to another account');
    const probes = [
      on.request('POST', `/api/owner/orders/${w.order.id}/cancel`, { session: w.luis }),
      on.request('POST', `/api/provider/orders/${w.order.id}/cancel`, { session: w.other }),
      on.request('PUT', `/api/provider/orders/${w.order.id}/status`, { session: w.other, body: { status: 'in_delivery' } }),
    ];
    for (const r of await Promise.all(probes)) {
      assert.equal(r.status, 404);
      assert.deepEqual(r.body, { code: 'NOT_FOUND' });
    }
    const unknown = await on.request('POST', `/api/owner/orders/${ID}/cancel`, { session: w.luis });
    assert.deepEqual([unknown.status, unknown.body], [404, { code: 'NOT_FOUND' }], 'a foreign order and a missing order answer the same');
  });

  test('TEST-SEC-321 another provider cannot change the availability of a product it does not own', async () => {
    const r = await on.request('PUT', `/api/provider/products/${w.product.id}/availability`, { session: w.other, body: { available: false } });
    assert.equal(r.status, 404);
    assert.equal((await on.admin.query('SELECT available FROM offering WHERE id = $1', [w.product.id])).rows[0].available, true);
  });
});

describe('input robustness of the ordering endpoints', { skip: SKIP }, () => {
  const place = (body, session) => on.request('POST', '/api/owner/orders', { session: session ?? w.ana, body });
  const base = () => ({ productId: w.product.id, quantity: 1, deliveryAddress: 'Calle 100 # 15-20' });
  const ordersOf = async (id) => Number((await on.admin.query('SELECT count(*) FROM product_order WHERE owner_id = $1', [id])).rows[0].count);

  test('TEST-SEC-330 the client cannot set the price, the status, the provider or the owner: unknown fields are rejected', async () => {
    const before = await ordersOf(w.ana.id);
    for (const extra of [{ unitPriceCop: 1 }, { totalCop: 1 }, { status: 'closed' }, { providerId: w.other.id }, { ownerId: w.luis.id }, { id: ID }]) {
      const r = await place({ ...base(), ...extra });
      assert.equal(r.status, 422, JSON.stringify(extra));
      assert.ok(r.body.fields.some((f) => f.reason === 'NOT_ALLOWED'), JSON.stringify(extra));
    }
    assert.equal(await ordersOf(w.ana.id), before, 'nothing was stored');
  });

  test('TEST-SEC-331 the price is the product\'s price at that moment, whatever the client believes', async () => {
    const r = await place({ ...base(), quantity: 3 });
    assert.equal(r.status, 201);
    assert.equal(r.body.unitPriceCop, 40000);
    assert.equal(r.body.totalCop, 120000);
  });

  test('TEST-SEC-332 the delivery address is trimmed, limited to 300 characters, and stored and returned as plain text', async () => {
    const hostile = `'; DROP TABLE product_order; -- <script>alert(1)</script>`;
    const stored = await place({ ...base(), deliveryAddress: `   ${hostile}   ` });
    assert.equal(stored.status, 201);
    assert.equal(stored.body.deliveryAddress, hostile, 'trimmed, otherwise verbatim (no markup interpretation on the server)');
    assert.equal(Number((await on.admin.query('SELECT count(*) FROM product_order')).rows[0].count) > 0, true, 'the table still exists');
    assert.equal((await place({ ...base(), deliveryAddress: 'x'.repeat(300) })).status, 201);
    const tooLong = await place({ ...base(), deliveryAddress: 'x'.repeat(301) });
    assert.equal(tooLong.status, 422);
    assert.equal(tooLong.body.fields[0].reason, 'TOO_LONG');
    assert.equal((await place({ ...base(), deliveryAddress: 12345 })).status, 422);
    assert.equal((await place({ ...base(), deliveryAddress: ['a'] })).status, 422);
  });

  test('TEST-SEC-333 malformed bodies answer 422 or 400-class errors, never 500', async () => {
    const bodies = [undefined, null, [], 'text', 42, true];
    for (const body of bodies) {
      const r = await on.request('POST', '/api/owner/orders', { session: w.ana, ...(body === undefined ? {} : { body }) });
      assert.ok(r.status >= 400 && r.status < 500, `body ${JSON.stringify(body)}: ${r.status} ${r.text}`);
    }
    const broken = await on.request('POST', '/api/owner/orders', { session: w.ana, raw: '{"productId": ' });
    assert.ok(broken.status >= 400 && broken.status < 500, `broken JSON: ${broken.status}`);
    for (const status of [undefined, null, '', 1, ['closed'], { a: 1 }, 'cancelled', 'confirmed', 'IN_DELIVERY']) {
      const r = await on.request('PUT', `/api/provider/orders/${w.order.id}/status`, { session: w.provider, body: status === undefined ? {} : { status } });
      assert.ok(r.status >= 400 && r.status < 500, `status ${JSON.stringify(status)}: ${r.status}`);
    }
    assert.equal((await on.admin.query('SELECT status FROM product_order WHERE id = $1', [w.order.id])).rows[0].status, 'confirmed');
  });

  test('TEST-SEC-334 ids in the path: malformed, wrong case and unknown ids answer 404 (or are accepted case-insensitively), never a database error', async () => {
    for (const id of ['x', '1', '../../etc/passwd', '%27%20OR%201=1', 'null', '11111111-1111-1111-1111-11111111111', ID]) {
      for (const [method, path, session, body] of [
        ['POST', `/api/owner/orders/${id}/cancel`, w.ana],
        ['POST', `/api/provider/orders/${id}/cancel`, w.provider],
        ['PUT', `/api/provider/orders/${id}/status`, w.provider, { status: 'in_delivery' }],
        ['GET', `/api/products/${id}/order-context`, w.ana],
        ['PUT', `/api/provider/products/${id}/availability`, w.provider, { available: true }],
      ]) {
        const r = await on.request(method, path, { session, body });
        assert.equal(r.status, 404, `${method} ${path}: ${r.status} ${r.text}`);
      }
    }
    const upper = await on.request('GET', `/api/products/${w.product.id.toUpperCase()}/order-context`, { session: w.ana });
    assert.equal(upper.status, 200, 'an upper-case UUID is the same product');
  });

  test('TEST-SEC-335 a burst of simultaneous orders is all stored correctly (no lost or duplicated rows)', async () => {
    const owner = await on.signUpOwner();
    const results = await Promise.all(Array.from({ length: 12 }, (_, i) => place({ ...base(), quantity: i + 1 }, owner)));
    assert.ok(results.every((r) => r.status === 201), results.map((r) => r.status).join(','));
    assert.equal(await ordersOf(owner.id), 12);
    assert.equal(new Set(results.map((r) => r.body.id)).size, 12);
  });

  test('TEST-SEC-336 NFR-002: the owner\'s order list shows the provider\'s public data only (no email, no internal ids of accounts beyond the provider id)', async () => {
    const text = (await on.request('GET', '/api/owner/orders', { session: w.ana })).text;
    assert.ok(!text.includes(w.provider.email), 'no provider login email');
    assert.ok(!/password|hash|session/i.test(text));
    assert.ok(!text.includes(w.ana.email), 'not even the owner\'s own email is echoed');
  });
});
