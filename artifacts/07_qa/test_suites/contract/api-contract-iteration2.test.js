// P07.1 (iteration 2) — Contract tests for the endpoints added in iteration 2: every response is
// validated against artifacts/05_architecture/API_SPEC_V2.yaml with the strict validator of
// support/schema-validator.js (additionalProperties:false means an undocumented field is a violation).
// Error statuses are checked against the outcome catalogue (CTR-001).
// Test ids: TEST-CT-1nn.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHarness, SKIP } from '../support/harness.js';
import { responseSchema, spec, validate } from '../support/schema-validator.js';

let h;
let w;
const BOGOTA = (date, hour) => `${date}T${String(hour).padStart(2, '0')}:00:00-05:00`;

before(async () => {
  if (SKIP) return;
  h = await createHarness({ config: { SESSION_IDLE_MINUTES: '100000', SESSION_ABSOLUTE_HOURS: '100000' } });
  const clinic = await h.setupProvider('clinic');
  await h.request('PUT', '/api/provider/profile', {
    session: clinic, body: { publicName: 'Clínica Contrato Dos', contactPhone: '6015550000', contactEmail: 'c2@clinica.test', address: 'Calle 2 # 3-4' },
  });
  const vet = await h.setupProvider('independent');
  const service = await h.publishService(clinic, { name: 'Contrato consulta', modality: 'both' });
  const vetService = await h.publishService(vet, { name: 'Contrato visita' });
  const product = await h.publishProduct(clinic, { name: 'Contrato alimento' });
  const owner = await h.signUpOwner();
  w = { clinic, vet, service, vetService, product, owner };
});
after(async () => { if (h) await h.close(); });

function conforms(label, method, specPath, response, expectedStatus) {
  assert.equal(response.status, expectedStatus, `${label}: ${response.text}`);
  const schema = responseSchema(method, specPath, expectedStatus);
  assert.ok(schema, `${label}: API_SPEC_V2 documents a JSON ${expectedStatus} response for ${method.toUpperCase()} ${specPath}`);
  assert.deepEqual(validate(schema, response.body), [], `${label}: ${JSON.stringify(response.body)}`);
}

describe('iteration-2 success responses conform to API_SPEC_V2.yaml', { skip: SKIP }, () => {
  test('TEST-CT-101 US-004 to US-007: pets list, add, edit and remove', async () => {
    const added = await h.request('POST', '/api/owner/pets', { session: w.owner, body: { name: 'Contrato', species: 'cat', breed: 'B', ageYears: 0, weightKg: 2.5, heightCm: 20 } });
    conforms('add pet', 'post', '/api/owner/pets', added, 201);
    conforms('list pets', 'get', '/api/owner/pets', await h.request('GET', '/api/owner/pets', { session: w.owner }), 200);
    const edited = await h.request('PUT', `/api/owner/pets/${added.body.id}`, { session: w.owner, body: { name: 'Contrato 2', species: 'cat', breed: 'B', ageYears: 1 } });
    conforms('edit pet', 'put', '/api/owner/pets/{petId}', edited, 200);
    conforms('remove pet', 'delete', '/api/owner/pets/{petId}', await h.request('DELETE', `/api/owner/pets/${added.body.id}`, { session: w.owner }), 200);
  });

  test('TEST-CT-102 US-011 US-012 US-014 US-015: update and remove offerings', async () => {
    const service = await h.request('PUT', `/api/provider/services/${w.service.id}`, { session: w.clinic, body: { name: 'Contrato consulta', priceCop: 61000, species: 'dog', modality: 'both' } });
    conforms('update service', 'put', '/api/provider/services/{offeringId}', service, 200);
    const product = await h.request('PUT', `/api/provider/products/${w.product.id}`, { session: w.clinic, body: { name: 'Contrato alimento', priceCop: 91000, species: 'dog' } });
    conforms('update product', 'put', '/api/provider/products/{offeringId}', product, 200);
    const extra = await h.publishProduct(w.clinic, { name: 'Contrato para retirar' });
    conforms('remove offering', 'delete', '/api/provider/offerings/{offeringId}', await h.request('DELETE', `/api/provider/offerings/${extra.id}`, { session: w.clinic }), 200);
  });

  test('TEST-CT-103 US-022 US-023 US-025 US-026: cancel, reschedule context and reschedule for both parties', async () => {
    const book = async (hour) => (await h.book(w.owner, { serviceId: w.service.id, petId: w.owner.petId, startsAt: BOGOTA('2026-10-13', hour), modality: 'home', visitAddress: 'Calle 9' })).body;
    const a1 = await book(9);
    const a2 = await book(10);
    const a3 = await book(11);
    const a4 = await book(12);
    conforms('owner context', 'get', '/api/owner/appointments/{appointmentId}/reschedule-context',
      await h.request('GET', `/api/owner/appointments/${a1.id}/reschedule-context`, { session: w.owner }), 200);
    conforms('provider context', 'get', '/api/provider/appointments/{appointmentId}/reschedule-context',
      await h.request('GET', `/api/provider/appointments/${a2.id}/reschedule-context?weekStart=2026-10-19`, { session: w.clinic }), 200);
    conforms('owner reschedule', 'post', '/api/owner/appointments/{appointmentId}/reschedule',
      await h.request('POST', `/api/owner/appointments/${a1.id}/reschedule`, { session: w.owner, body: { startsAt: BOGOTA('2026-10-15', 9) } }), 200);
    conforms('provider reschedule', 'post', '/api/provider/appointments/{appointmentId}/reschedule',
      await h.request('POST', `/api/provider/appointments/${a2.id}/reschedule`, { session: w.clinic, body: { startsAt: BOGOTA('2026-10-15', 10) } }), 200);
    conforms('owner cancel', 'post', '/api/owner/appointments/{appointmentId}/cancel',
      await h.request('POST', `/api/owner/appointments/${a3.id}/cancel`, { session: w.owner }), 200);
    conforms('provider cancel', 'post', '/api/provider/appointments/{appointmentId}/cancel',
      await h.request('POST', `/api/provider/appointments/${a4.id}/cancel`, { session: w.clinic }), 200);
  });

  test('TEST-CT-104 US-035 to US-040: voice search (searched, retried, empty) and every assistant answer kind', async () => {
    for (const transcript of ['busco contrato para mi perro', 'para mi gato', 'contrato']) {
      conforms(`voice "${transcript}"`, 'post', '/api/search/voice', await h.request('POST', '/api/search/voice', { session: w.owner, body: { transcript } }), 200);
    }
    const intents = new Set();
    for (const text of ['¿Qué veterinarias hay?', '¿Qué veterinarios a domicilio hay?', '¿Cuál es el horario de Clínica Contrato Dos?',
      '¿Dónde queda Clínica Contrato Dos?', '¿Dónde queda la clínica Inexistente?', '¿Cuánto cuesta una consulta?', '¿Quién vende contrato?',
      '¿Cuánto cuesta un trasplante?', '¿Cuándo es mi próxima cita?', 'Ayuda', 'Cancela mi cita', 'hola qué tal']) {
      const response = await h.request('POST', '/api/assistant/messages', { session: w.owner, body: { text, viaVoice: false } });
      conforms(`assistant "${text}"`, 'post', '/api/assistant/messages', response, 200);
      intents.add(response.body.intent);
    }
    assert.deepEqual([...intents].sort(), ['action_request', 'fallback', 'help', 'my_appointments', 'no_match', 'offerings', 'provider_contact', 'provider_hours', 'providers']);
  });
});

describe('iteration-2 error responses follow the outcome catalogue (CTR-001)', { skip: SKIP }, () => {
  test('TEST-CT-110: representative failures of every new endpoint are ErrorResponse bodies with the catalogued status', async () => {
    const errorSchema = spec.components.schemas.ErrorResponse;
    const past = (await h.book(w.owner, { serviceId: w.service.id, petId: w.owner.petId, startsAt: BOGOTA('2026-10-12', 11), modality: 'clinic' })).body;
    h.clock.set('2026-10-12T16:30:00Z');
    const cases = [
      ['add pet invalid', await h.request('POST', '/api/owner/pets', { session: w.owner, body: {} }), 422, 'VALIDATION_FAILED'],
      ['edit unknown pet', await h.request('PUT', '/api/owner/pets/00000000-0000-4000-8000-000000000000', { session: w.owner, body: { name: 'a', species: 'dog', breed: 'b', ageYears: 1 } }), 404, 'NOT_FOUND'],
      ['update service invalid', await h.request('PUT', `/api/provider/services/${w.service.id}`, { session: w.clinic, body: {} }), 422, 'VALIDATION_FAILED'],
      ['remove unknown offering', await h.request('DELETE', '/api/provider/offerings/00000000-0000-4000-8000-000000000000', { session: w.clinic }), 404, 'NOT_FOUND'],
      ['cancel started', await h.request('POST', `/api/owner/appointments/${past.id}/cancel`, { session: w.owner }), 409, 'APPOINTMENT_NOT_CHANGEABLE'],
      ['provider context started', await h.request('GET', `/api/provider/appointments/${past.id}/reschedule-context`, { session: w.clinic }), 409, 'APPOINTMENT_NOT_CHANGEABLE'],
      ['context bad week', await h.request('GET', `/api/owner/appointments/${past.id}/reschedule-context?weekStart=2026-10-13`, { session: w.owner }), null, null],
      ['voice invalid', await h.request('POST', '/api/search/voice', { session: w.owner, body: {} }), 422, 'VALIDATION_FAILED'],
      ['assistant invalid', await h.request('POST', '/api/assistant/messages', { session: w.owner, body: { text: '' } }), 422, 'VALIDATION_FAILED'],
      ['assistant as provider', await h.request('POST', '/api/assistant/messages', { session: w.clinic, body: { text: 'Ayuda' } }), 404, 'NOT_FOUND'],
    ];
    h.clock.set('2026-10-12T15:00:00Z');
    for (const [label, response, status, code] of cases) {
      if (status) {
        assert.equal(response.status, status, `${label}: ${response.text}`);
        assert.equal(response.body.code, code, label);
      } else {
        assert.ok([409, 422].includes(response.status), `${label}: ${response.status}`);
      }
      assert.deepEqual(validate(errorSchema, response.body), [], `${label}: ${response.text}`);
    }
  });

  test('TEST-CT-120: the iteration-2 routes are documented in API_SPEC_V2; deferred order routes are documented but not served', async () => {
    const implemented = [
      ['post', '/api/owner/pets'], ['put', '/api/owner/pets/{petId}'], ['delete', '/api/owner/pets/{petId}'],
      ['put', '/api/provider/services/{offeringId}'], ['put', '/api/provider/products/{offeringId}'],
      ['delete', '/api/provider/offerings/{offeringId}'],
      ['post', '/api/owner/appointments/{appointmentId}/cancel'], ['post', '/api/provider/appointments/{appointmentId}/cancel'],
      ['get', '/api/owner/appointments/{appointmentId}/reschedule-context'], ['get', '/api/provider/appointments/{appointmentId}/reschedule-context'],
      ['post', '/api/owner/appointments/{appointmentId}/reschedule'], ['post', '/api/provider/appointments/{appointmentId}/reschedule'],
      ['post', '/api/search/voice'], ['post', '/api/assistant/messages'],
    ];
    for (const [method, path] of implemented) assert.ok(spec.paths[path]?.[method], `${method.toUpperCase()} ${path} is in API_SPEC_V2.yaml`);
    const id = '00000000-0000-4000-8000-000000000000';
    for (const [method, path, session] of [
      ['GET', `/api/products/${w.product.id}/order-context`, w.owner], ['POST', '/api/owner/orders', w.owner], ['GET', '/api/owner/orders', w.owner],
      ['GET', '/api/provider/orders', w.clinic], ['PUT', `/api/provider/orders/${id}/status`, w.clinic],
      ['PUT', `/api/provider/products/${w.product.id}/availability`, w.clinic],
    ]) {
      assert.ok(spec.paths[path.replace(w.product.id, '{productId}').replace(id, '{orderId}')], `${path} is documented`);
      const response = await h.request(method, path, { session, body: method === 'GET' ? undefined : {} });
      assert.equal(response.status, 404, `${method} ${path} (US-027 to US-033 are DEFERRED)`);
    }
  });
});
