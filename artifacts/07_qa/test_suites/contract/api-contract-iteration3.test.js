// P07.1 (iteration 3) — Contract tests for the ordering endpoints: every response is validated against
// artifacts/05_architecture/API_SPEC_V2.yaml with the strict validator of support/schema-validator.js
// (additionalProperties:false means an undocumented field is a violation). Error statuses are checked
// against the outcome catalogue (CTR-001) and against the statuses the specification documents per operation.
// Photo recognition is client-side only (ADR-023): the API has no photo endpoint, which is also checked.
// Test ids: TEST-CT-2nn.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHarness, SKIP } from '../support/harness.js';
import { responseSchema, spec, validate } from '../support/schema-validator.js';

let h;
let w;

before(async () => {
  if (SKIP) return;
  h = await createHarness({ config: { FEATURES: 'stock,orders,order_status,order_cancel_owner,order_cancel_provider' } });
  const clinic = await h.setupProvider('clinic', { name: 'Clínica Contrato Tres' });
  const product = await h.publishProduct(clinic, { name: 'Contrato producto', priceCop: 33000 });
  const ana = await h.signUpOwner({ name: 'Ana Contrato' });
  w = { clinic, product, ana };
});
after(async () => { if (h) await h.close(); });

function conforms(label, method, specPath, response, expectedStatus) {
  assert.equal(response.status, expectedStatus, `${label}: ${response.text}`);
  const schema = responseSchema(method, specPath, expectedStatus);
  assert.ok(schema, `${label}: API_SPEC_V2 documents a JSON ${expectedStatus} response for ${method.toUpperCase()} ${specPath}`);
  assert.deepEqual(validate(schema, response.body), [], `${label}: ${JSON.stringify(response.body)}`);
}

const place = (quantity = 2) => h.request('POST', '/api/owner/orders', {
  session: w.ana, body: { productId: w.product.id, quantity, deliveryAddress: 'Calle 50 # 20-30' },
});

describe('ordering success responses conform to API_SPEC_V2.yaml', { skip: SKIP }, () => {
  test('TEST-CT-201 US-027 getOrderContext and placeOrder (201 OwnerOrder)', async () => {
    conforms('order context', 'get', '/api/products/{productId}/order-context', await h.request('GET', `/api/products/${w.product.id}/order-context`, { session: w.ana }), 200);
    conforms('place order', 'post', '/api/owner/orders', await place(), 201);
  });

  test('TEST-CT-202 US-029 listOwnerOrders (200)', async () => {
    await place();
    conforms('owner orders', 'get', '/api/owner/orders', await h.request('GET', '/api/owner/orders', { session: w.ana }), 200);
  });

  test('TEST-CT-203 US-028 listProviderOrders (200 ProviderOrder[])', async () => {
    await place();
    conforms('provider orders', 'get', '/api/provider/orders', await h.request('GET', '/api/provider/orders', { session: w.clinic }), 200);
  });

  test('TEST-CT-204 US-030 advanceOrderStatus (200 ProviderOrder) for both steps', async () => {
    const id = (await place()).body.id;
    const path = '/api/provider/orders/{orderId}/status';
    conforms('dispatch', 'put', path, await h.request('PUT', `/api/provider/orders/${id}/status`, { session: w.clinic, body: { status: 'in_delivery' } }), 200);
    conforms('deliver', 'put', path, await h.request('PUT', `/api/provider/orders/${id}/status`, { session: w.clinic, body: { status: 'closed' } }), 200);
  });

  test('TEST-CT-205 US-031 cancelOwnOrder (200 OwnerOrder) and US-032 cancelProviderOrder (200 ProviderOrder)', async () => {
    const a = (await place()).body.id;
    const b = (await place()).body.id;
    const own = await h.request('POST', `/api/owner/orders/${a}/cancel`, { session: w.ana });
    conforms('owner cancel', 'post', '/api/owner/orders/{orderId}/cancel', own, 200);
    assert.equal(own.body.status, 'cancelled');
    const prov = await h.request('POST', `/api/provider/orders/${b}/cancel`, { session: w.clinic });
    conforms('provider cancel', 'post', '/api/provider/orders/{orderId}/cancel', prov, 200);
    assert.equal(prov.body.status, 'cancelled');
  });

  test('TEST-CT-206 US-033 setProductAvailability (200) and a product published as available (201)', async () => {
    const off = await h.request('PUT', `/api/provider/products/${w.product.id}/availability`, { session: w.clinic, body: { available: false } });
    conforms('availability off', 'put', '/api/provider/products/{productId}/availability', off, 200);
    conforms('availability on', 'put', '/api/provider/products/{productId}/availability', await h.request('PUT', `/api/provider/products/${w.product.id}/availability`, { session: w.clinic, body: { available: true } }), 200);
    const created = await h.request('POST', '/api/provider/products', { session: w.clinic, body: { name: 'Contrato nuevo', priceCop: 12000, species: 'cat' } });
    conforms('publish product', 'post', '/api/provider/products', created, 201);
    assert.equal(created.body.available, true, 'AC-111');
  });
});

describe('ordering error responses match the documented statuses and the outcome catalogue', { skip: SKIP }, () => {
  const documented = (method, path) => Object.keys(spec.paths[path][method].responses).map(Number);

  test('TEST-CT-210 every error the ordering operations return is a status documented for that operation', async () => {
    const id = (await place()).body.id;
    const cases = [
      ['post', '/api/owner/orders', await h.request('POST', '/api/owner/orders', { session: w.ana, body: { productId: w.product.id, quantity: 0, deliveryAddress: '' } }), 422],
      ['post', '/api/owner/orders', await h.request('POST', '/api/owner/orders', { session: w.ana, body: { productId: '11111111-1111-4111-8111-111111111111', quantity: 1, deliveryAddress: 'x' } }), 409],
      ['post', '/api/owner/orders', await h.request('POST', '/api/owner/orders', { body: {} }), 401],
      ['post', '/api/owner/orders', await h.request('POST', '/api/owner/orders', { session: w.ana, body: {}, headers: { origin: 'https://evil.example' } }), 403],
      ['put', '/api/provider/orders/{orderId}/status', await h.request('PUT', `/api/provider/orders/${id}/status`, { session: w.clinic, body: { status: 'closed' } }), 409],
      ['put', '/api/provider/orders/{orderId}/status', await h.request('PUT', `/api/provider/orders/${id}/status`, { session: w.clinic, body: { status: 'nonsense' } }), 422],
      ['put', '/api/provider/orders/{orderId}/status', await h.request('PUT', `/api/provider/orders/${id}/status`, { session: w.ana, body: { status: 'in_delivery' } }), 404],
      ['post', '/api/owner/orders/{orderId}/cancel', await h.request('POST', '/api/owner/orders/11111111-1111-4111-8111-111111111111/cancel', { session: w.ana }), 404],
      ['put', '/api/provider/products/{productId}/availability', await h.request('PUT', `/api/provider/products/${w.product.id}/availability`, { session: w.clinic, body: { available: 'x' } }), 422],
    ];
    await h.request('POST', `/api/owner/orders/${id}/cancel`, { session: w.ana });
    cases.push(['post', '/api/provider/orders/{orderId}/cancel', await h.request('POST', `/api/provider/orders/${id}/cancel`, { session: w.clinic }), 409]);
    for (const [method, path, response, status] of cases) {
      assert.equal(response.status, status, `${method.toUpperCase()} ${path}: ${response.text}`);
      assert.ok(documented(method, path).includes(status), `${method.toUpperCase()} ${path} returns ${status} but API_SPEC_V2 documents ${documented(method, path)}`);
      const schema = responseSchema(method, path, status);
      if (schema) assert.deepEqual(validate(schema, response.body), [], `${path} ${status}: ${response.text}`);
      assert.equal(typeof response.body.code, 'string', 'CTR-001: the body carries a code');
    }
  });

  test('TEST-CT-211 CTR-001: the 422 of an invalid order names each failing field with a reason', async () => {
    const r = await h.request('POST', '/api/owner/orders', { session: w.ana, body: { productId: w.product.id, quantity: 100, deliveryAddress: '   ' } });
    assert.equal(r.status, 422);
    assert.equal(r.body.code, 'VALIDATION_FAILED');
    const byField = Object.fromEntries(r.body.fields.map((f) => [f.field, f.reason]));
    assert.deepEqual(byField, { quantity: 'OUT_OF_RANGE', deliveryAddress: 'REQUIRED' });
  });
});

describe('the specification and the implementation agree on the ordering surface', { skip: SKIP }, () => {
  test('TEST-CT-220 ordering operations carry the switch and interface the architecture assigns (ADR-017, IF-026..IF-032)', () => {
    const expected = {
      'put /api/provider/products/{productId}/availability': 'stock',
      'get /api/products/{productId}/order-context': 'orders',
      'post /api/owner/orders': 'orders',
      'get /api/owner/orders': 'orders',
      'post /api/owner/orders/{orderId}/cancel': 'order_cancel_owner',
      'get /api/provider/orders': 'orders',
      'put /api/provider/orders/{orderId}/status': 'order_status',
      'post /api/provider/orders/{orderId}/cancel': 'order_cancel_provider',
    };
    for (const [key, feature] of Object.entries(expected)) {
      const [method, path] = key.split(' ');
      assert.equal(spec.paths[path]?.[method]?.['x-vetcare-feature'], feature, key);
    }
  });

  test('TEST-CT-221 ADR-023: photo recognition happens in the browser, so the API exposes no photo or image endpoint', () => {
    const paths = Object.keys(spec.paths);
    assert.deepEqual(paths.filter((p) => /photo|image|picture|upload|recogni/i.test(p)), []);
    for (const operations of Object.values(spec.paths)) {
      for (const operation of Object.values(operations)) {
        const content = operation?.requestBody?.content ?? {};
        assert.deepEqual(Object.keys(content).filter((type) => !type.includes('json')), [], 'no non-JSON request body (no multipart/image upload)');
      }
    }
  });
});
