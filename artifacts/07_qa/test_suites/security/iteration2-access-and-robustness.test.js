// P07.1 (iteration 2) — Access control and input robustness of the endpoints added in iteration 2
// (IF-033 to IF-042). Expected behavior: AC-013 and API_SPEC_V2 (wrong account type → NOT_FOUND,
// no session → UNAUTHENTICATED), CR-021 (origin check on every mutating request), CR-005 / CTR-001
// (client input never causes a 5xx; DEF-001 regression for the new free-text fields), BR-041,
// BR-045, BR-050 and the IDOR rules of AC-018, AC-031, AC-036 and AC-064.
// Test ids: TEST-SEC-1nn.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHarness, SKIP } from '../support/harness.js';

let h;
let w;
const BOGOTA = (date, hour) => `${date}T${String(hour).padStart(2, '0')}:00:00-05:00`;
const ZERO_ID = '00000000-0000-4000-8000-000000000000';

before(async () => {
  if (SKIP) return;
  h = await createHarness({ config: { SESSION_IDLE_MINUTES: '100000', SESSION_ABSOLUTE_HOURS: '100000' } });
  const clinic = await h.setupProvider('clinic');
  const service = await h.publishService(clinic, { name: 'Consulta segura' });
  const product = await h.publishProduct(clinic, { name: 'Producto seguro' });
  const owner = await h.signUpOwner();
  const appointment = (await h.book(owner, { serviceId: service.id, petId: owner.petId, startsAt: BOGOTA('2026-10-14', 9) })).body;
  w = { clinic, service, product, owner, appointment };
});
after(async () => { if (h) await h.close(); });

/** Every iteration-2 endpoint with a valid body, and the account type that may use it. */
function endpoints() {
  const pet = { name: 'Nube', species: 'cat', breed: 'Mestiza', ageYears: 2 };
  return [
    ['owner', 'GET', '/api/owner/pets'],
    ['owner', 'POST', '/api/owner/pets', pet],
    ['owner', 'PUT', `/api/owner/pets/${w.owner.petId}`, pet],
    ['owner', 'DELETE', `/api/owner/pets/${w.owner.petId}`],
    ['owner', 'POST', `/api/owner/appointments/${w.appointment.id}/cancel`],
    ['owner', 'GET', `/api/owner/appointments/${w.appointment.id}/reschedule-context`],
    ['owner', 'POST', `/api/owner/appointments/${w.appointment.id}/reschedule`, { startsAt: BOGOTA('2026-10-15', 9) }],
    ['owner', 'POST', '/api/search/voice', { transcript: 'consulta' }],
    ['owner', 'POST', '/api/assistant/messages', { text: 'Ayuda' }],
    ['provider', 'PUT', `/api/provider/services/${w.service.id}`, { name: 'X', priceCop: 1000, species: 'dog', modality: 'clinic' }],
    ['provider', 'PUT', `/api/provider/products/${w.product.id}`, { name: 'X', priceCop: 1000, species: 'dog' }],
    ['provider', 'DELETE', `/api/provider/offerings/${w.product.id}`],
    ['provider', 'POST', `/api/provider/appointments/${w.appointment.id}/cancel`],
    ['provider', 'GET', `/api/provider/appointments/${w.appointment.id}/reschedule-context`],
    ['provider', 'POST', `/api/provider/appointments/${w.appointment.id}/reschedule`, { startsAt: BOGOTA('2026-10-15', 9) }],
  ];
}

async function snapshot() {
  return (await h.admin.query(`
    SELECT (SELECT json_agg(t ORDER BY id) FROM (SELECT id, name, removed_at FROM pet) t) AS pets,
           (SELECT json_agg(t ORDER BY id) FROM (SELECT id, name, price_cop, removed_at FROM offering) t) AS offerings,
           (SELECT json_agg(t ORDER BY id) FROM (SELECT id, status, starts_at FROM appointment) t) AS appointments`)).rows[0];
}

describe('iteration-2 endpoints: authentication, account type and origin (AC-013, BR-041, CR-021)', { skip: SKIP }, () => {
  test('TEST-SEC-101 AC-013: without a session every new endpoint answers 401 UNAUTHENTICATED and changes nothing', async () => {
    const before = await snapshot();
    for (const [, method, path, body] of endpoints()) {
      const response = await h.request(method, path, { body });
      assert.equal(response.status, 401, `${method} ${path}`);
      assert.deepEqual(response.body, { code: 'UNAUTHENTICATED' }, `${method} ${path}`);
    }
    assert.deepEqual(await snapshot(), before);
  });

  test('TEST-SEC-102 AC-013 BR-041 AC-128: the other account type gets NOT_FOUND and changes nothing', async () => {
    const before = await snapshot();
    for (const [role, method, path, body] of endpoints()) {
      const session = role === 'owner' ? w.clinic : w.owner;
      const response = await h.request(method, path, { session, body });
      assert.equal(response.status, 404, `${method} ${path} as ${role === 'owner' ? 'provider' : 'owner'}`);
      assert.deepEqual(response.body, { code: 'NOT_FOUND' });
    }
    assert.deepEqual(await snapshot(), before);
  });

  test('TEST-SEC-103 CR-021: every new mutating request with an empty Origin, or from another origin, is refused before acting', async () => {
    const before = await snapshot();
    for (const [role, method, path, body] of endpoints()) {
      if (method === 'GET') continue;
      const session = role === 'owner' ? w.owner : w.clinic;
      for (const origin of ['', 'https://evil.example']) {
        const headers = { origin };
        const response = await h.request(method, path, { session, body, headers });
        assert.equal(response.status, 403, `${method} ${path} origin=${origin}`);
        assert.deepEqual(response.body, { code: 'FORBIDDEN_ORIGIN' });
      }
    }
    assert.deepEqual(await snapshot(), before);
  });
});

describe('iteration-2 endpoints: robustness (CR-005, CTR-001, DEF-001 regression)', { skip: SKIP }, () => {
  test('TEST-SEC-110 DEF-001: a NUL character in the new free-text inputs is VALIDATION_FAILED, never a server error', async () => {
    const NUL = 'a\u0000b';
    const pet = { name: 'x', species: 'dog', breed: 'x', ageYears: 1 };
    const probes = [
      ['add pet name', 'POST', '/api/owner/pets', w.owner, { ...pet, name: NUL }],
      ['add pet breed', 'POST', '/api/owner/pets', w.owner, { ...pet, breed: NUL }],
      ['edit pet name', 'PUT', `/api/owner/pets/${w.owner.petId}`, w.owner, { ...pet, name: NUL }],
      ['update service name', 'PUT', `/api/provider/services/${w.service.id}`, w.clinic, { name: NUL, priceCop: 1000, species: 'dog', modality: 'clinic' }],
      ['update product name', 'PUT', `/api/provider/products/${w.product.id}`, w.clinic, { name: NUL, priceCop: 1000, species: 'dog' }],
      ['voice transcript', 'POST', '/api/search/voice', w.owner, { transcript: NUL }],
      ['assistant question', 'POST', '/api/assistant/messages', w.owner, { text: NUL }],
      ['reschedule time', 'POST', `/api/owner/appointments/${w.appointment.id}/reschedule`, w.owner, { startsAt: NUL }],
    ];
    const before = await snapshot();
    for (const [label, method, path, session, body] of probes) {
      const response = await h.request(method, path, { session, body });
      assert.equal(response.status, 422, `${label}: ${response.text}`);
      assert.equal(response.body.code, 'VALIDATION_FAILED', label);
    }
    assert.deepEqual(await snapshot(), before);
  });

  test('TEST-SEC-111: malformed or unknown identifiers in the new paths are NOT_FOUND, never a server error', async () => {
    const ids = ['not-a-uuid', ZERO_ID, '%00', "1' OR '1'='1"];
    for (const id of ids) {
      const encoded = encodeURIComponent(id);
      for (const [session, method, path, body] of [
        [w.owner, 'PUT', `/api/owner/pets/${encoded}`, { name: 'x', species: 'dog', breed: 'x', ageYears: 1 }],
        [w.owner, 'DELETE', `/api/owner/pets/${encoded}`],
        [w.owner, 'POST', `/api/owner/appointments/${encoded}/cancel`],
        [w.owner, 'GET', `/api/owner/appointments/${encoded}/reschedule-context`],
        [w.clinic, 'DELETE', `/api/provider/offerings/${encoded}`],
        [w.clinic, 'POST', `/api/provider/appointments/${encoded}/reschedule`, { startsAt: BOGOTA('2026-10-15', 9) }],
      ]) {
        const response = await h.request(method, path, { session, body });
        assert.equal(response.status, 404, `${method} ${path}: ${response.text}`);
      }
    }
  });

  test('TEST-SEC-112 mass assignment: owner, provider, removal and availability cannot be set through the new request bodies', async () => {
    const stranger = await h.signUpOwner();
    const added = await h.request('POST', '/api/owner/pets', {
      session: stranger, body: { name: 'Infiltrado', species: 'dog', breed: 'x', ageYears: 1, ownerId: w.owner.id, removedAt: null, id: ZERO_ID },
    });
    if (added.status === 201) {
      const row = (await h.admin.query('SELECT owner_id FROM pet WHERE id = $1', [added.body.id])).rows[0];
      assert.equal(row.owner_id, stranger.id, 'an extra ownerId is ignored');
      assert.notEqual(added.body.id, ZERO_ID);
    } else {
      assert.equal(added.status, 422, added.text);
    }
    const otherClinic = await h.setupProvider('clinic');
    const updated = await h.request('PUT', `/api/provider/products/${w.product.id}`, {
      session: w.clinic, body: { name: 'Producto seguro', priceCop: 2000, species: 'dog', available: false, providerId: otherClinic.id },
    });
    assert.ok([200, 422].includes(updated.status), updated.text);
    const row = (await h.admin.query('SELECT provider_id, available FROM offering WHERE id = $1', [w.product.id])).rows[0];
    assert.equal(row.provider_id, w.clinic.id, 'the product stays with its provider');
    assert.equal(row.available, true, 'availability is not changed by an update (API_SPEC IF-036)');
  });

  test('TEST-SEC-113 BR-042 BR-045: SQL and LIKE metacharacters in voice and assistant text are data, not commands or wildcards', async () => {
    const before = await snapshot();
    const injection = await h.request('POST', '/api/search/voice', { session: w.owner, body: { transcript: "'; DELETE FROM offering; --" } });
    assert.equal(injection.status, 200);
    assert.deepEqual(injection.body.results, []);
    const wildcard = await h.request('POST', '/api/search/voice', { session: w.owner, body: { transcript: '%' } });
    assert.deepEqual(wildcard.body.results ?? [], [], '"%" does not match every offering');
    const asked = await h.request('POST', '/api/assistant/messages', { session: w.owner, body: { text: '¿Cuánto cuesta _?' } });
    assert.equal(asked.status, 200);
    assert.notEqual(asked.body.intent, 'offerings', '"_" does not match every offering');
    assert.deepEqual(await snapshot(), before);
  });

  test('TEST-SEC-114 AC-064 AC-018: an owner\'s appointments of another owner do not leak through the reschedule context', async () => {
    const stranger = await h.signUpOwner();
    const response = await h.request('GET', `/api/owner/appointments/${w.appointment.id}/reschedule-context`, { session: stranger });
    assert.equal(response.status, 404);
    assert.deepEqual(response.body, { code: 'NOT_FOUND' });
  });
});
