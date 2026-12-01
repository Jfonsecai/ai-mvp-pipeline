// US-028 — IF-030 provider's orders (AC-072, AC-073; NFR-002). Fake database; the same rules run
// against PostgreSQL in ordering-provider.database.test.js.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/application.js';
import { createOrderingRouter } from '../src/modules/ordering/ordering.js';
import { fakeSessionDb, fixedClock, startApp, testConfig } from './helpers.js';

const OWNER = '33333333-3333-4333-8333-333333333333';
const PROVIDER = '11111111-1111-4111-8111-111111111111';
const OTHER = '55555555-5555-4555-8555-555555555555';
const row = {
  id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', product_id: '22222222-2222-4222-8222-222222222222', product_name: 'Arena retirada',
  owner_name: 'Ana Dueña', quantity: 3, unit_price_cop: 15000, total_cop: '45000', delivery_address: 'Calle 1 # 2',
  status: 'cancelled', placed_at: new Date('2026-11-29T18:30:00Z'),
};

function makeDb(rows = [row]) {
  const at = { last_seen_at: new Date('2026-11-30T11:55:00Z'), absolute_expires_at: new Date('2026-11-30T20:00:00Z'), ended_at: null };
  const sessions = fakeSessionDb({
    provider: { account_id: PROVIDER, account_type: 'provider', ...at },
    other: { account_id: OTHER, account_type: 'provider', ...at },
    owner: { account_id: OWNER, account_type: 'owner', ...at },
  });
  const seen = [];
  return {
    seen,
    query(text, params = []) {
      if (/^\s*SELECT s\.account_id/.test(text) || /^\s*UPDATE session SET last_seen_at/.test(text)) return sessions.query(text, params);
      if (/FROM product_order po/.test(text)) {
        seen.push({ text, params });
        return { rows: params[0] === PROVIDER ? rows : [] };
      }
      throw new Error(`Unexpected query: ${text}`);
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
const as = (token) => ({ cookie: `vetcare_session=${token}` });

test('AC-072: the provider sees product, quantity, owner name, address, status — even for removed products and cancelled orders', async () => {
  const db = makeDb();
  const response = await (await open(db))('/api/provider/orders', { headers: as('provider') });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { orders: [{
    id: row.id, product: { id: row.product_id, name: 'Arena retirada' }, ownerName: 'Ana Dueña', quantity: 3,
    unitPriceCop: 15000, totalCop: 45000, deliveryAddress: 'Calle 1 # 2', status: 'cancelled', placedAt: '2026-11-29T18:30:00.000Z',
  }] });
  const [{ text, params }] = db.seen;
  assert.match(text, /WHERE po\.provider_id = \$1/);
  assert.match(text, /ORDER BY po\.placed_at DESC/);
  assert.doesNotMatch(text, /removed_at/); // orders of products removed later stay visible (CR-P06-001)
  assert.doesNotMatch(text, /status\s*(<>|!=|NOT IN|IN)/i); // every status is listed
  assert.doesNotMatch(text, /email|phone/); // NFR-002
  assert.deepEqual(params, [PROVIDER]);
});

test('AC-073: the list is scoped to the signed-in provider', async () => {
  const response = await (await open())('/api/provider/orders', { headers: as('other') });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { orders: [] });
});

test('US-028 IF-030 is provider-only, needs a session and the orders switch', async () => {
  const request = await open();
  assert.equal((await request('/api/provider/orders', { headers: as('owner') })).status, 404);
  assert.equal((await request('/api/provider/orders')).status, 401);
  const disabled = await (await open(makeDb(), []))('/api/provider/orders', { headers: as('provider') });
  assert.equal(disabled.status, 404);
  assert.deepEqual(await disabled.json(), { code: 'NOT_FOUND' });
});
