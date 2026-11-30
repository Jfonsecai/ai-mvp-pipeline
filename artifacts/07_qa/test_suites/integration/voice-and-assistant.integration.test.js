// P07.1 (iteration 2) — Voice search (US-035) and the VetCare Assistant (US-036 to US-040) at the API
// level, plus text search by provider name (AC-038 as amended by CR-P06-002). Black-box over HTTP
// with the real application and PostgreSQL.
// Expected behavior: REQUIREMENTS_V4.md v4.3 (AC-038, AC-115 to AC-148, AC-159, AC-160; BR-041 to
// BR-054; EDGE-036 to EDGE-047), API_SPEC_V2.yaml (IF-041, IF-042) and the answer templates of
// UX_SPEC_V3 SCR-UX-018 (wording fixed by ADR-019). Browser speech itself (recognition, synthesis)
// is UI and is covered by the e2e suite.
//
// Fixed clock: Monday 2026-10-12 10:00 Bogota. Test ids: TEST-VS-nnn (voice), TEST-AS-nnn (assistant).
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createLogger } from '../../../../src/shared/logger.js';
import { createHarness, SKIP, weekOf } from '../support/harness.js';

const logLines = [];
let h;
let w; // the shared world
const BOGOTA = (date, hour) => `${date}T${String(hour).padStart(2, '0')}:00:00-05:00`;

before(async () => {
  if (SKIP) return;
  h = await createHarness({
    logger: createLogger({ write: (line) => logLines.push(String(line)) }),
    config: { SESSION_IDLE_MINUTES: '100000', SESSION_ABSOLUTE_HOURS: '100000' },
  });
  const profile = (provider, body) => h.request('PUT', '/api/provider/profile', { session: provider, body });
  // Providers (names chosen so that alphabetical order is easy to read).
  const patitas = await h.setupProvider('clinic', { name: 'Clínica Patitas', hours: weekOf({ 1: [8, 12], 2: [14, 18] }) });
  await profile(patitas, { publicName: 'Clínica Patitas', contactPhone: '6015550101', contactEmail: 'patitas@example.test', address: 'Calle 45 # 12-10' });
  const patitasNorte = await h.setupProvider('clinic', { name: 'Clínica Patitas Norte' });
  // Clínica Centro shares no name word with another provider, so it gets the single-provider hours and contact
  // answers (any question naming "Patitas" lists both Patitas providers, BR-052).
  const centro = await h.setupProvider('clinic', { name: 'Clínica Centro', hours: weekOf({ 1: [8, 12], 2: [14, 18] }) });
  await profile(centro, { publicName: 'Clínica Centro', contactPhone: '6015550202', contactEmail: 'centro@example.test', address: 'Carrera 7 # 20-15' });
  const huesos = await h.setupProvider('independent', { name: 'Doctor Huesos', hours: null });
  await profile(huesos, { publicName: 'Doctor Huesos', contactPhone: '3001234567', contactEmail: 'huesos@example.test' });
  const bosque = await h.setupProvider('independent', { name: 'Bosque Veterinaria' });
  const vetBosque = await h.setupProvider('independent', { name: 'Vet Bosque' }); // shares the distinctive word of Bosque Veterinaria

  // Offerings. Patitas offers at home ("both"); Centro only at the clinic.
  const svc = (p, name, priceCop, species, modality) => h.publishService(p, { name, priceCop, species, ...(modality ? { modality } : {}) });
  const vacPerro = await svc(patitas, 'Vacunación', 50000, 'dog', 'both');
  await svc(centro, 'Vacunación felina', 45000, 'cat', 'clinic');
  await svc(bosque, 'Vacunación a domicilio', 70000, 'dog');
  await svc(centro, 'Baño para perro', 30000, 'dog', 'clinic');
  await svc(patitasNorte, 'Baño para gato', 35000, 'cat', 'clinic');
  for (const [i, price] of [60000, 40000, 55000, 40000, 80000, 65000].entries()) {
    await svc(i % 2 ? centro : patitasNorte, `Consulta ${['general', 'básica', 'completa', 'rápida', 'especial', 'nocturna'][i]}`, price, 'dog', 'clinic');
  }
  await h.publishProduct(patitas, { name: 'Alimento para gato adulto', priceCop: 90000, species: 'cat' });
  const removed = await svc(centro, 'Vacunación retirada', 1000, 'dog', 'clinic');
  await h.request('DELETE', `/api/provider/offerings/${removed.id}`, { session: centro });

  // Owner with appointments: 3 upcoming (booked out of order), 1 today at 11:00 that has started when
  // TEST-AS-030 moves the clock to 11:30, 1 cancelled; plus another owner's appointment.
  const owner = await h.signUpOwner();
  const otherOwner = await h.signUpOwner();
  const bookAt = (who, date, hour) => h.book(who, { serviceId: vacPerro.id, petId: who.petId, startsAt: BOGOTA(date, hour), modality: 'clinic' });
  const past = await bookAt(owner, '2026-10-12', 11);
  const upcoming = [];
  for (const [date, hour] of [['2026-10-20', 15], ['2026-10-13', 14], ['2026-10-19', 10]]) { // Patitas: Monday 8-12, Tuesday 14-18
    upcoming.push(await bookAt(owner, date, hour));
  }
  for (const r of [past, ...upcoming]) assert.equal(r.status, 201, r.text);
  const cancelled = await bookAt(owner, '2026-10-13', 15);
  await h.request('POST', `/api/owner/appointments/${cancelled.body.id}/cancel`, { session: owner });
  const strangers = await bookAt(otherOwner, '2026-10-13', 16);
  w = { patitas, patitasNorte, centro, huesos, bosque, vetBosque, owner, otherOwner, past, upcoming, cancelled, strangers };
});
after(async () => { if (h) await h.close(); });

const voice = (body, session = w.owner) => h.request('POST', '/api/search/voice', { session, body });
const ANONYMOUS = {}; // no cookie (undefined would select the default owner session)
const typed = async (q, species = 'all') => (await h.request('GET', `/api/search?q=${encodeURIComponent(q)}&species=${species}`, { session: w.owner })).body.results;
const ask = async (text, session = w.owner) => h.request('POST', '/api/assistant/messages', { session, body: { text } });
const answer = async (text) => {
  const response = await ask(text);
  assert.equal(response.status, 200, `${text}: ${response.text}`);
  return response.body;
};
const tableCounts = async () => Object.fromEntries((await h.admin.query(
  `SELECT 'account' t, count(*) n FROM account UNION ALL SELECT 'session', count(*) FROM session
   UNION ALL SELECT 'pet', count(*) FROM pet UNION ALL SELECT 'offering', count(*) FROM offering
   UNION ALL SELECT 'appointment', count(*) FROM appointment UNION ALL SELECT 'scheduled', count(*) FROM appointment WHERE status = 'scheduled'
   UNION ALL SELECT 'product_order', count(*) FROM product_order`,
)).rows.map((r) => [r.t, Number(r.n)]));

describe('AC-038 (CR-P06-002) text search by provider name', { skip: SKIP }, () => {
  test('TEST-VS-001 AC-038: a provider\'s name finds its offerings, case- and accent-insensitively, once each', async () => {
    const results = await typed('clinica PATITAS');
    const providers = new Set(results.map((r) => r.provider.name));
    assert.deepEqual([...providers].sort(), ['Clínica Patitas', 'Clínica Patitas Norte']);
    assert.equal(new Set(results.map((r) => r.id)).size, results.length, 'no duplicates');
    assert.equal(results.some((r) => r.name === 'Vacunación retirada'), false, 'removed offerings stay out');
  });
});

describe('US-035 voice search (AC-115 to AC-120, AC-159; BR-041 to BR-044, BR-050, BR-053; EDGE-036, EDGE-037, EDGE-047)', { skip: SKIP }, () => {
  test('TEST-VS-010 AC-115 AC-117 BR-042: "busco vacunación para mi perro" → text "vacunación", filter dog, same results as typing', async () => {
    const response = await voice({ transcript: 'busco vacunación para mi perro' });
    assert.equal(response.status, 200, response.text);
    assert.equal(response.body.transcript, 'busco vacunación para mi perro', 'what was heard is returned (AC-117)');
    assert.equal(response.body.outcome, 'searched');
    assert.equal(response.body.query, 'vacunación');
    assert.equal(response.body.species, 'dog');
    assert.equal(response.body.retried, false);
    assert.deepEqual(response.body.results, await typed('vacunación', 'dog'));
    assert.deepEqual(response.body.results.map((r) => r.name).sort(), ['Vacunación', 'Vacunación a domicilio']);
  });

  test('TEST-VS-011 AC-119: a phrase without species keeps the current filter', async () => {
    for (const species of ['cat', 'dog', 'all']) {
      const body = (await voice({ transcript: 'necesito un baño', species })).body;
      assert.equal(body.query, 'baño', species);
      assert.equal(body.species, species);
      assert.deepEqual(body.results, await typed('baño', species), species);
    }
    assert.equal((await voice({ transcript: 'necesito un baño' })).body.species, 'all', 'default filter is all');
  });

  test('TEST-VS-012 AC-120 EDGE-036: only filler and species words → no search', async () => {
    for (const transcript of ['para mi gato', 'busco perritos', 'quiero un  por favor']) {
      const body = (await voice({ transcript })).body;
      assert.equal(body.outcome, 'empty_query', transcript);
      assert.deepEqual(body.results, [], transcript);
      assert.equal('query' in body, false, `${transcript}: no query for empty_query`);
    }
  });

  test('TEST-VS-013 AC-159 BR-053 EDGE-047: an offering name with a species word is found by the second search', async () => {
    const body = (await voice({ transcript: 'alimento para gato adulto' })).body;
    assert.equal(body.retried, true);
    assert.equal(body.query, 'alimento para gato adulto');
    assert.equal(body.species, 'cat');
    assert.deepEqual(body.results.map((r) => r.name), ['Alimento para gato adulto']);
    assert.deepEqual(body.results, await typed('alimento para gato adulto', 'cat'));
  });

  test('TEST-VS-014 BR-043 EDGE-037: species words and connectors in any case/accent; both species → filter all', async () => {
    for (const [transcript, species] of [
      ['vacunación para mis PERRITOS', 'dog'], ['Vacunación de Gátos', 'cat'], ['vacunación para mi gatito', 'cat'],
      ['vacunación perro', 'dog'],
    ]) {
      const body = (await voice({ transcript })).body;
      assert.equal(body.species, species, transcript);
      assert.equal(body.query.toLowerCase(), 'vacunación', transcript);
    }
    const both = (await voice({ transcript: 'baño para perros y gatos', species: 'cat' })).body;
    assert.equal(both.species, 'all', 'both species named → all (EDGE-037)');
    assert.doesNotMatch(both.query ?? '', /perro|gato/i);
  });

  test('TEST-VS-015 BR-044: filler words are removed only at the start and the end, case-insensitively', async () => {
    for (const [transcript, query] of [
      ['quiero un corte de uñas por favor', 'corte de uñas'],
      ['ME GUSTARÍA LA consulta general', 'consulta general'],
      ['estoy buscando unos baños', 'baños'],
      ['consulta quiero', 'consulta quiero'],
    ]) {
      const body = (await voice({ transcript })).body;
      assert.equal((body.query ?? '').toLowerCase(), query, transcript);
    }
  });

  test('TEST-VS-016 FR-040 / API_SPEC: transcript required and at most 300 characters; species must be a filter value', async () => {
    const fields = (r) => (r.body.fields ?? []).map((f) => `${f.field}:${f.reason}`);
    assert.deepEqual(fields(await voice({})), ['transcript:REQUIRED']);
    assert.deepEqual(fields(await voice({ transcript: '   ' })), ['transcript:REQUIRED']);
    assert.deepEqual(fields(await voice({ transcript: 'a'.repeat(301) })), ['transcript:TOO_LONG']);
    assert.equal((await voice({ transcript: 'a'.repeat(300) })).status, 200);
    assert.deepEqual(fields(await voice({ transcript: 'baño', species: 'bird' })), ['species:NOT_ALLOWED']);
    assert.equal((await voice({ transcript: 42 })).status, 422);
  });

  test('TEST-VS-017 BR-041: voice search is for signed-in owners only', async () => {
    assert.equal((await voice({ transcript: 'baño' }, ANONYMOUS)).status, 401);
    const asProvider = await voice({ transcript: 'baño' }, w.centro);
    assert.equal(asProvider.status, 404);
    assert.deepEqual(asProvider.body, { code: 'NOT_FOUND' });
  });

  test('TEST-VS-018 BR-050 NFR-007 CR-027: a transcript is neither stored nor logged', async () => {
    const before = await tableCounts();
    const marker = `vacuna secreta ${Date.now()}`;
    logLines.length = 0;
    await voice({ transcript: marker });
    assert.deepEqual(await tableCounts(), before);
    assert.equal(logLines.some((line) => line.includes('secreta')), false, 'the transcript is not in the log');
  });
});

describe('US-036 / US-040 talk to the assistant, help and fallback (AC-125, AC-127 to AC-129, AC-145 to AC-147; BR-045, BR-046, BR-050)', { skip: SKIP }, () => {
  const FALLBACK = 'No entendí tu pregunta. Prueba con: «¿Qué veterinarias hay?» o «¿Cuánto cuesta un baño para perro?». Si tu mascota necesita atención, busca un servicio y agenda una cita con un veterinario.';
  const HELP = 'Puedes preguntarme: veterinarias disponibles («¿Qué veterinarias hay?», «¿Qué veterinarios a domicilio hay?»); quién ofrece algo («¿Quién ofrece vacunación para gatos?»); precios («¿Cuánto cuesta una consulta?»); horario y contacto («¿Cuál es el horario de [veterinaria]?», «¿Dónde queda [veterinaria]?»); y tus citas («¿Cuándo es mi próxima cita?»).';

  test('TEST-AS-001 AC-145: "Ayuda" and "¿Qué puedo preguntarte?" give the help text with examples', async () => {
    for (const text of ['Ayuda', '¿Qué puedo preguntarte?']) {
      const body = await answer(text);
      assert.equal(body.intent, 'help', text);
      assert.equal(body.text, HELP, text);
    }
  });

  test('TEST-AS-002 AC-146 AC-147 BR-046 EDGE-039 EDGE-046: unrecognized and medical questions get the fallback and a link to search', async () => {
    for (const text of ['asdf qwer', '¿Qué medicamento le doy a mi perro para la fiebre?', '¿Mi gato está enfermo si no come?', 'cuéntame un chiste']) {
      const body = await answer(text);
      assert.equal(body.intent, 'fallback', text);
      assert.equal(body.text, FALLBACK, text);
      assert.equal(body.linkTo, 'search', text);
      assert.deepEqual(body.items, [], text);
    }
  });

  test('TEST-AS-003 AC-129 BR-045 EDGE-046: action requests change nothing and point to the right screen', async () => {
    const before = await tableCounts();
    const book = await answer('Agenda una cita para mi perro mañana');
    assert.equal(book.intent, 'action_request');
    assert.equal(book.text, 'Solo puedo darte información. Para agendar una cita, ve a Buscar.');
    assert.equal(book.linkTo, 'search');
    for (const text of ['Cancela mi cita', 'Reprograma mi próxima cita']) {
      const body = await answer(text);
      assert.equal(body.intent, 'action_request', text);
      assert.equal(body.text, 'Solo puedo darte información. Para cancelar o reprogramar, ve a Mis citas.', text);
      assert.equal(body.linkTo, 'owner_appointments', text);
    }
    assert.deepEqual(await tableCounts(), before, 'read-only');
  });

  test('TEST-AS-004 AC-128 BR-041: providers and anonymous visitors cannot use the assistant', async () => {
    assert.equal((await ask('Ayuda', ANONYMOUS)).status, 401);
    const provider = await ask('Ayuda', w.patitas);
    assert.equal(provider.status, 404);
    assert.deepEqual(provider.body, { code: 'NOT_FOUND' });
  });

  test('TEST-AS-005 AC-127 BR-050 CR-027: answering stores nothing and does not log the question', async () => {
    const before = await tableCounts();
    logLines.length = 0;
    await answer('¿Cuál es el horario de Clínica Patitas? pregunta-privada');
    assert.deepEqual(await tableCounts(), before);
    assert.equal(logLines.some((line) => line.includes('pregunta-privada')), false);
  });

  test('TEST-AS-006 API_SPEC AssistantQuestion: text required, at most 200 characters; viaVoice boolean', async () => {
    const send = (body) => h.request('POST', '/api/assistant/messages', { session: w.owner, body });
    const fields = (r) => (r.body.fields ?? []).map((f) => `${f.field}:${f.reason}`);
    assert.deepEqual(fields(await send({})), ['text:REQUIRED']);
    assert.deepEqual(fields(await send({ text: '  ' })), ['text:REQUIRED']);
    assert.deepEqual(fields(await send({ text: 'a'.repeat(201) })), ['text:TOO_LONG']);
    assert.equal((await send({ text: 'a'.repeat(200) })).status, 200);
    assert.equal((await send({ text: 'Ayuda', viaVoice: 'yes' })).status, 422);
    assert.equal((await send({ text: 'Ayuda', viaVoice: true })).status, 200);
  });
});

describe('US-037 providers (AC-130 to AC-135, AC-160; BR-047, BR-052, BR-054; EDGE-040, EDGE-042, EDGE-045)', { skip: SKIP }, () => {
  const row = (name, type) => `${name} — ${type === 'clinic' ? 'Clínica' : 'Veterinario independiente'}`;

  test('TEST-AS-010 AC-130 BR-047: total providers, at most 5 listed alphabetically, each linking to its profile', async () => {
    const body = await answer('¿Qué veterinarias hay?');
    assert.equal(body.intent, 'providers');
    assert.equal(body.total, 6);
    assert.equal(body.text, 'Hay 6 veterinarias y veterinarios en VetCare. Te muestro 5:');
    assert.deepEqual(body.items.map((i) => i.label), [
      row('Bosque Veterinaria', 'independent'), row('Clínica Centro', 'clinic'), row('Clínica Patitas', 'clinic'),
      row('Clínica Patitas Norte', 'clinic'), row('Doctor Huesos', 'independent'),
    ], 'alphabetical, the sixth (Vet Bosque) is cut');
    assert.deepEqual(body.items[2].target, { screen: 'provider_profile', providerId: w.patitas.id });
  });

  test('TEST-AS-011 AC-131: only clinics or only independent veterinarians are counted and listed', async () => {
    const clinics = await answer('¿Qué clínicas hay?');
    assert.equal(clinics.total, 3);
    assert.match(clinics.text, /^Hay 3 clínicas/);
    assert.ok(clinics.items.every((i) => i.label.endsWith('— Clínica')));
    const independents = await answer('¿Qué veterinarios independientes hay?');
    assert.equal(independents.total, 3);
    assert.match(independents.text, /^Hay 3 veterinarios independientes/);
    assert.ok(independents.items.every((i) => i.label.endsWith('— Veterinario independiente')));
  });

  test('TEST-AS-012 AC-160 BR-054: home-visit providers are those with at least one service at the owner\'s home', async () => {
    const body = await answer('¿Qué veterinarios a domicilio hay?');
    assert.equal(body.text, `Hay ${body.total} proveedores con servicios a domicilio. Te muestro ${body.items.length}:`);
    assert.deepEqual(body.items.map((i) => i.label), [row('Bosque Veterinaria', 'independent'), row('Clínica Patitas', 'clinic')],
      'Patitas ("both") and Bosque Veterinaria (home) yes; Centro and Patitas Norte (clinic only) no; Doctor Huesos and Vet Bosque have no service');
  });

  test('TEST-AS-013 AC-132: working days and hours of a named provider, Monday first, with a profile link', async () => {
    const body = await answer('¿Cuál es el horario de Clínica Centro?');
    assert.equal(body.intent, 'provider_hours');
    assert.match(body.text, /^Clínica Centro atiende: lunes de 8:00 .+ a 12:00 .+; martes de 2:00 .+ a 6:00 .+\.$/);
    assert.deepEqual(body.items.map((i) => i.target), [{ screen: 'provider_profile', providerId: w.centro.id }]);
  });

  test('TEST-AS-014 EDGE-045: a provider without working hours', async () => {
    const body = await answer('¿Cuál es el horario de Doctor Huesos?');
    assert.equal(body.text, 'Doctor Huesos aún no ha definido su horario de atención.');
  });

  test('TEST-AS-015 AC-133: address (when present), phone and e-mail from the public profile', async () => {
    const centro = await answer('¿Cuál es el teléfono de Clínica Centro?');
    assert.equal(centro.intent, 'provider_contact');
    assert.equal(centro.text, 'Clínica Centro: dirección Carrera 7 # 20-15; teléfono 6015550202; correo centro@example.test.');
    const huesos = await answer('¿Dónde queda Doctor Huesos?');
    assert.equal(huesos.text, 'Doctor Huesos: teléfono 3001234567; correo huesos@example.test.', 'no address → omitted');
  });

  test('TEST-AS-016 AC-134 EDGE-042: a name matching several providers lists them and asks to be more specific', async () => {
    // "Bosque" matches Bosque Veterinaria and Vet Bosque under BR-052 and under the ARCHITECTURE_V4 refinement alike.
    const body = await answer('¿Cuál es el horario de Bosque?');
    assert.equal(body.intent, 'several_matches');
    assert.equal(body.text, 'Encontré varias veterinarias con ese nombre. ¿Cuál de estas?');
    assert.deepEqual(body.items.map((i) => i.label), [row('Bosque Veterinaria', 'independent'), row('Vet Bosque', 'independent')]);
  });

  // TEST-AS-018, TEST-AS-019 and TEST-AS-040 follow BR-052 as written ("partial match on its public name").
  // P07.2 found BR-052, ARCHITECTURE_V4 §4 row 4 and the code in conflict (DEF-103). On 2026-11-30 the team chose
  // BR-052 as written (option 1): every provider whose name partially matches is listed. ARCHITECTURE_V4 and the
  // code were aligned in P07.3 round 3, and these tests are no longer `todo`.
  test('TEST-AS-018 BR-052 AC-134: "Patitas" is a partial match of both "Clínica Patitas" and "Clínica Patitas Norte"', async () => {
    const body = await answer('¿Cuál es el horario de Patitas?');
    assert.equal(body.intent, 'several_matches');
    assert.deepEqual(body.items.map((i) => i.label), [row('Clínica Patitas', 'clinic'), row('Clínica Patitas Norte', 'clinic')]);
  });

  test('TEST-AS-019 BR-052 AC-134: the full name "Clínica Patitas Norte" also partially matches "Clínica Patitas", so both are listed', async () => {
    const body = await answer('¿Cuál es el horario de Clínica Patitas Norte?');
    assert.equal(body.intent, 'several_matches');
    assert.deepEqual(body.items.map((i) => i.label), [row('Clínica Patitas', 'clinic'), row('Clínica Patitas Norte', 'clinic')]);
  });

  test('TEST-AS-040 BR-052 ARCHITECTURE_V4 §4 row 4: "centro" is a distinctive name word, so "Centro" finds Clínica Centro', async () => {
    const body = await answer('¿Dónde queda Centro?');
    assert.equal(body.intent, 'provider_contact', body.text);
    assert.match(body.text, /^Clínica Centro: /);
  });

  test('TEST-AS-017 AC-135 EDGE-040: an unknown provider name shows no other provider', async () => {
    const body = await answer('¿Dónde queda la veterinaria Luna Azul?');
    assert.equal(body.intent, 'no_match');
    assert.equal(body.text, 'No encontré esa veterinaria.');
    assert.deepEqual(body.items, []);
    assert.equal(body.linkTo, 'search');
  });
});

describe('US-038 offerings and prices (AC-136 to AC-140; BR-008, BR-042, BR-047; EDGE-040)', { skip: SKIP }, () => {
  test('TEST-AS-020 AC-136 BR-042 BR-047: who offers vaccination: total, rows sorted by price then name, same matching as the search', async () => {
    const body = await answer('¿Quién ofrece vacunación?');
    assert.equal(body.intent, 'offerings');
    const searched = await typed('vacunación');
    assert.equal(body.total, searched.length);
    assert.equal(body.text, `Encontré ${body.total} resultados para «vacunación». Te muestro ${body.items.length}:`);
    assert.deepEqual(body.items.map((i) => i.label), [
      'Vacunación felina — Gato — $ 45.000 — Clínica Centro',
      'Vacunación — Perro — $ 50.000 — Clínica Patitas',
      'Vacunación a domicilio — Perro — $ 70.000 — Bosque Veterinaria',
    ]);
    assert.deepEqual(body.items[1].target, { screen: 'provider_profile', providerId: w.patitas.id });
  });

  test('TEST-AS-021 AC-137 BR-008: a species in the question filters the offerings', async () => {
    const body = await answer('¿Qué servicios de baño hay para gatos?');
    assert.match(body.text, /para gatos\. Te muestro/);
    assert.deepEqual(body.items.map((i) => i.label), ['Baño para gato — Gato — $ 35.000 — Clínica Patitas Norte']);
  });

  test('TEST-AS-022 AC-138 AC-139 BR-047: prices of at most 5, the total, and a search link when there are more', async () => {
    const body = await answer('¿Cuánto cuesta una consulta?');
    assert.equal(body.total, 6);
    assert.equal(body.items.length, 5);
    const prices = body.items.map((i) => Number(i.label.split(' — ')[2].replace(/[^0-9]/g, '')));
    assert.deepEqual(prices, [...prices].sort((a, b) => a - b), 'lowest price first');
    assert.deepEqual(body.items.slice(0, 2).map((i) => i.label.split(' — ')[0]), ['Consulta básica', 'Consulta rápida'], 'equal price → by name');
    assert.ok(body.items.every((i) => i.label.split(' — ').length === 4), 'each row names its provider');
    assert.deepEqual(body.searchLink, { q: 'consulta', species: 'all' });
  });

  test('TEST-AS-023 AC-140 EDGE-040: nothing matches', async () => {
    const body = await answer('¿Cuánto cuesta una cirugía de cadera?');
    assert.equal(body.intent, 'no_match');
    assert.match(body.text, /^No encontré servicios ni productos para «.+»\.$/);
    assert.equal(body.linkTo, 'search');
  });

  test('TEST-AS-024 BR-042 (CR-P06-002): an offering question naming a provider uses the provider-name matching', async () => {
    const body = await answer('¿Qué servicios ofrece Bosque Veterinaria?');
    assert.equal(body.intent, 'offerings');
    assert.deepEqual(body.items.map((i) => i.label), ['Vacunación a domicilio — Perro — $ 70.000 — Bosque Veterinaria']);
  });
});

describe('US-039 my next appointments (AC-141 to AC-144; BR-048; EDGE-041)', { skip: SKIP }, () => {
  test('TEST-AS-030 AC-141 AC-143 AC-144 BR-047 BR-048: up to 5 upcoming scheduled own appointments, nearest first', async () => {
    h.clock.set('2026-10-12T16:30:00Z'); // 11:30 Bogota: the 11:00 appointment has started
    try {
      const body = await answer('¿Cuándo es mi próxima cita?');
      assert.equal(body.intent, 'my_appointments');
      assert.equal(body.total, 3, 'the 3 upcoming scheduled ones: not the cancelled, the started 11:00, nor another owner\'s');
      assert.equal(body.text, 'Tienes 3 citas próximas:');
      assert.equal(body.items.length, 3);
      const dates = body.items.map((i) => i.label);
      assert.match(dates[0], /13/);
      assert.match(dates[1], /19/);
      assert.match(dates[2], /20/);
      for (const item of body.items) {
        assert.match(item.label, / — Vacunación con Clínica Patitas — Firulais$/);
        assert.equal(item.target.screen, 'owner_appointments');
      }
    } finally {
      h.clock.set('2026-10-12T15:00:00Z');
    }
  });

  test('TEST-AS-031 AC-141: a single upcoming appointment uses the one-appointment sentence', async () => {
    const solo = await h.signUpOwner();
    const service = (await h.request('GET', `/api/providers/${w.patitas.id}`, { session: solo })).body.services[0];
    await h.book(solo, { serviceId: service.id, petId: solo.petId, startsAt: BOGOTA('2026-10-19', 9), modality: 'clinic' });
    const response = await ask('¿Cuándo es mi próxima cita?', solo);
    assert.match(response.body.text, /^Tu próxima cita es el .+ a las .+: Vacunación con Clínica Patitas para Firulais\.$/);
  });

  test('TEST-AS-032 AC-142 EDGE-041: no upcoming appointments', async () => {
    const fresh = await h.signUpOwner();
    const response = await ask('¿Tengo citas próximas?', fresh);
    assert.equal(response.body.intent, 'my_appointments');
    assert.equal(response.body.text, 'No tienes citas próximas.');
    assert.equal(response.body.linkTo, 'search');
  });
});
