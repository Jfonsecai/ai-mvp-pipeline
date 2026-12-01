// US-033 (IF-026 setProductAvailability): AC-100, AC-101, AC-111; BR-030, BR-031.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { createApp } from '../src/application.js';
import { createCatalogRouter, validateAvailabilityUpdate } from '../src/modules/catalog/offerings.js';
import { API_SPEC_PATH, fakeSessionDb, fixedClock, read, startApp, testConfig } from './helpers.js';

const CLINIC_ID = '11111111-1111-4111-8111-111111111111';
const INDEPENDENT_ID = '22222222-2222-4222-8222-222222222222';
const OWNER_ID = '33333333-3333-4333-8333-333333333333';
const OTHER_PROVIDER_ID = '44444444-4444-4444-8444-444444444444';
const OWN_PRODUCT = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
const OTHER_PRODUCT = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2';
const OWN_SERVICE = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3';
const REMOVED_PRODUCT = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4';

const session = (accountId, accountType) => ({
  account_id: accountId,
  account_type: accountType,
  last_seen_at: new Date('2026-10-12T11:55:00Z'),
  absolute_expires_at: new Date('2026-10-12T20:00:00Z'),
  ended_at: null,
});

function makeDb() {
  const sessions = fakeSessionDb({
    clinic: session(CLINIC_ID, 'provider'),
    independent: session(INDEPENDENT_ID, 'provider'),
    owner: session(OWNER_ID, 'owner'),
  });
  const offerings = new Map([
    [OWN_PRODUCT, { id: OWN_PRODUCT, provider_id: CLINIC_ID, provider_type: 'clinic', kind: 'product', name: 'Alimento', price_cop: 9000, species: 'cat', modality: null, available: true, removed_at: null }],
    [OTHER_PRODUCT, { id: OTHER_PRODUCT, provider_id: OTHER_PROVIDER_ID, provider_type: 'clinic', kind: 'product', name: 'Ajeno', price_cop: 1000, species: 'dog', modality: null, available: true, removed_at: null }],
    [OWN_SERVICE, { id: OWN_SERVICE, provider_id: CLINIC_ID, provider_type: 'clinic', kind: 'service', name: 'Consulta', price_cop: 50000, species: 'dog', modality: 'clinic', available: null, removed_at: null }],
    [REMOVED_PRODUCT, { id: REMOVED_PRODUCT, provider_id: CLINIC_ID, provider_type: 'clinic', kind: 'product', name: 'Retirado', price_cop: 1000, species: 'cat', modality: null, available: true, removed_at: new Date('2026-10-12T12:00:00Z') }],
  ]);
  const state = { queries: [], updates: [] };
  return {
    state,
    offerings,
    async query(text, params = []) {
      if (/^\s*SELECT s\.account_id/.test(text) || /^\s*UPDATE session SET last_seen_at/.test(text)) return sessions.query(text, params);
      state.queries.push(text.trim().split('\n')[0]);
      if (/^\s*SELECT provider_type FROM provider_profile/.test(text)) {
        const type = params[0] === CLINIC_ID ? 'clinic' : params[0] === INDEPENDENT_ID ? 'independent' : null;
        return { rows: type ? [{ provider_type: type }] : [] };
      }
      if (/^\s*UPDATE offering/.test(text)) {
        const [id, providerId, available] = params;
        const row = offerings.get(id);
        if (!row || row.provider_id !== providerId || row.kind !== 'product' || row.removed_at) return { rows: [] };
        state.updates.push(params);
        row.available = available;
        return { rows: [{ ...row }] };
      }
      if (/^\s*SELECT id, kind, name, price_cop, species, modality, available/.test(text)) {
        return { rows: [...offerings.values()].filter((row) => row.provider_id === params[0] && !row.removed_at) };
      }
      throw new Error(`Unexpected query: ${text}`);
    },
  };
}

const running = [];
async function openApp({ features = 'stock', db = makeDb() } = {}) {
  const server = await startApp(createApp({
    config: testConfig({ FEATURES: features }),
    db,
    clock: fixedClock('2026-10-12T12:00:00Z'),
    modules: [{ createRouter: createCatalogRouter }],
  }));
  running.push(server);
  return { db, request: server.request };
}
after(async () => Promise.all(running.map((server) => server.close())));

const headers = (cookie) => ({ cookie: `vetcare_session=${cookie}`, origin: 'https://vetcare.test', 'content-type': 'application/json' });
const update = (request, cookie, id, body) => request(`/api/provider/products/${id}/availability`, {
  method: 'PUT',
  headers: headers(cookie),
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

test('US-033 availability validator accepts only a boolean value', () => {
  assert.deepEqual(validateAvailabilityUpdate({ available: false }), { value: { available: false } });
  assert.deepEqual(validateAvailabilityUpdate({ available: true }), { value: { available: true } });
  assert.deepEqual(validateAvailabilityUpdate({}), { fields: [{ field: 'available', reason: 'REQUIRED' }] });
  assert.deepEqual(validateAvailabilityUpdate({ available: 'false' }), { fields: [{ field: 'available', reason: 'INVALID_FORMAT' }] });
  assert.deepEqual(validateAvailabilityUpdate({ available: false, productId: OWN_PRODUCT }), { fields: [{ field: 'productId', reason: 'NOT_ALLOWED' }] });
  assert.deepEqual(validateAvailabilityUpdate([]), { fields: [{ field: 'form', reason: 'REQUIRED' }] });
});

test('AC-100 / AC-101: provider can turn an own product off and on; it remains in the catalog', async () => {
  const { request, db } = await openApp();
  for (const available of [false, true]) {
    const response = await update(request, 'clinic', OWN_PRODUCT, { available });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      id: OWN_PRODUCT, kind: 'product', name: 'Alimento', priceCop: 9000, species: 'cat', available,
    });
  }
  assert.deepEqual(db.state.updates, [[OWN_PRODUCT, CLINIC_ID, false], [OWN_PRODUCT, CLINIC_ID, true]]);

  const catalog = await request('/api/provider/offerings', { headers: { cookie: 'vetcare_session=clinic' } });
  assert.equal(catalog.status, 200);
  const body = await catalog.json();
  assert.equal(body.products.find((product) => product.id === OWN_PRODUCT).available, true);
  assert.ok(body.products.some((product) => product.id === OWN_PRODUCT), 'unavailable products remain visible');
});

test('availability is provider-only, feature-gated, and limited to the provider own active products', async () => {
  const { request, db } = await openApp();
  assert.equal((await update(request, 'owner', OWN_PRODUCT, { available: false })).status, 404);
  assert.equal((await update(request, 'clinic', OTHER_PRODUCT, { available: false })).status, 404);
  assert.equal((await update(request, 'clinic', OWN_SERVICE, { available: false })).status, 404);
  assert.equal((await update(request, 'clinic', REMOVED_PRODUCT, { available: false })).status, 404);
  assert.equal((await update(request, 'clinic', 'not-an-id', { available: false })).status, 404);
  assert.deepEqual(db.state.updates, []);

  const disabled = await openApp({ features: '' });
  assert.equal((await update(disabled.request, 'clinic', OWN_PRODUCT, { available: false })).status, 404);
  assert.deepEqual(disabled.db.state.queries, []);
});

test('invalid input, foreign origins and wrong content type do not change product availability', async () => {
  const { request, db } = await openApp();
  for (const body of [{}, { available: 'yes' }, { available: false, extra: true }, 'invalid-json']) {
    assert.equal((await update(request, 'clinic', OWN_PRODUCT, body)).status, 422);
  }
  assert.equal((await request(`/api/provider/products/${OWN_PRODUCT}/availability`, {
    method: 'PUT', headers: { ...headers('clinic'), origin: 'https://evil.test' }, body: JSON.stringify({ available: false }),
  })).status, 403);
  assert.equal((await request(`/api/provider/products/${OWN_PRODUCT}/availability`, {
    method: 'PUT', headers: { ...headers('clinic'), 'content-type': 'text/plain' }, body: JSON.stringify({ available: false }),
  })).status, 403);
  assert.deepEqual(db.state.updates, []);
  assert.equal(db.offerings.get(OWN_PRODUCT).available, true);
});

test('IF-026 endpoint and payload match API_SPEC V2', () => {
  const spec = parse(read(API_SPEC_PATH));
  const operation = spec.paths['/api/provider/products/{productId}/availability'].put;
  assert.equal(operation.operationId, 'setProductAvailability');
  assert.equal(operation['x-vetcare-interface'], 'IF-026');
  assert.equal(operation['x-vetcare-feature'], 'stock');
  assert.equal(operation.requestBody.content['application/json'].schema.$ref, '#/components/schemas/AvailabilityUpdate');
});

test('the local demo enables stock and owner order cancellation', () => {
  const compose = parse(read('compose.yaml'));
  const features = compose.services.api.environment.FEATURES.split(',');
  assert.ok(features.includes('stock'));
  assert.ok(features.includes('order_cancel_owner'));
});
