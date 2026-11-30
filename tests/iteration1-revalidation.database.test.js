// P06.4 re-validation (2026-11-29) of the iteration-1 criteria that failed or were blocked only because a
// later screen did not exist yet: US-009 (AC-025, AC-026, AC-081), US-010 (AC-027), US-013 (AC-033),
// US-019 (AC-047) and US-020 (AC-052). Everything goes through the HTTP API on the real migrations, with
// the routers those stories depend on now mounted together.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { createApp } from '../src/application.js';
import { migrate } from '../src/db/migrator.js';
import { modules } from '../src/modules/index.js';
import { hashSessionToken } from '../src/modules/identity/sessions.js';
import { fixedClock, startApp, testConfig } from './helpers.js';

const url = process.env.TEST_DATABASE_URL;
const skip = url ? false : 'TEST_DATABASE_URL is not set (database test NOT_RUN)';
const schema = `vetcare_reval_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const NOW = new Date('2026-10-12T12:00:00Z'); // Monday 07:00 in Bogotá
const WEEK = '2026-10-12';
const J = { origin: 'https://vetcare.test', 'content-type': 'application/json' };
const tokens = { owner: 'reval-owner', clinic: 'reval-clinic', idle: 'reval-idle-clinic' };
const ids = {};
let admin;
let pool;
let app;
let schemaCreated = false;

async function addAccount(type, name, token) {
  const account = await admin.query(
    `INSERT INTO account (account_type, name, email, password_hash) VALUES ($1, $2, $3, 'test-hash') RETURNING id`,
    [type, name, `${randomUUID()}@example.test`],
  );
  await admin.query(
    `INSERT INTO session (token_hash, account_id, created_at, last_seen_at, absolute_expires_at) VALUES ($1, $2, $3, $3, $4)`,
    [hashSessionToken(token), account.rows[0].id, new Date('2026-10-12T11:55:00Z'), new Date('2026-10-12T20:00:00Z')],
  );
  return account.rows[0].id;
}

async function addClinic(name, token) {
  const id = await addAccount('provider', name, token);
  await admin.query(
    `INSERT INTO provider_profile (provider_id, provider_type, public_name, contact_email, address)
     VALUES ($1, 'clinic', $2, $3, 'Calle 9 # 1-2')`,
    [id, name, `${randomUUID()}@example.test`],
  );
  return id;
}

before(async () => {
  if (skip) return;
  admin = new pg.Client({ connectionString: url });
  await admin.connect();
  await admin.query(`CREATE SCHEMA ${schema}`);
  schemaCreated = true;
  await admin.query(`SET search_path TO ${schema}`);
  await migrate(admin, migrationsDir);
  pool = new pg.Pool({ connectionString: url, options: `-c search_path=${schema}`, max: 4 });

  ids.owner = await addAccount('owner', 'Reval Owner', tokens.owner);
  ids.pet = (await admin.query(
    `INSERT INTO pet (owner_id, name, species, breed, age_years) VALUES ($1, 'Lupe', 'dog', 'Criolla', 4) RETURNING id`,
    [ids.owner],
  )).rows[0].id;
  ids.clinic = await addClinic('Clínica Revalidación', tokens.clinic);
  ids.idle = await addClinic('Clínica Sin Horario', tokens.idle);

  app = await startApp(createApp({ config: testConfig(), db: pool, clock: fixedClock(NOW), modules }));
});

after(async () => {
  if (skip) return;
  if (app) await app.close();
  if (pool) await pool.end();
  if (admin) {
    if (schemaCreated) {
      await admin.query('SET search_path TO public');
      await admin.query(`DROP SCHEMA ${schema} CASCADE`);
    }
    await admin.end();
  }
});

const call = async (token, method, path, body) => {
  const response = await app.request(path, {
    method,
    headers: { cookie: `vetcare_session=${token}`, ...J },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: response.status, body: await response.json() };
};
const week = (works) => ({
  days: [1, 2, 3, 4, 5, 6, 7].map((weekday) => (works[weekday] ? { weekday, works: true, startHour: works[weekday][0], endHour: works[weekday][1] } : { weekday, works: false })),
});
const slotsOf = async (serviceId) => {
  const context = await call(tokens.owner, 'GET', `/api/services/${serviceId}/booking-context?weekStart=${WEEK}`);
  assert.equal(context.status, 200);
  return Object.fromEntries(context.body.days.map(({ date, slots }) => [date, slots]));
};

test('US-010 AC-027: a published clinic service appears in the catalog, on the public profile and in search', { skip }, async () => {
  const published = await call(tokens.clinic, 'POST', '/api/provider/services', { name: 'Vacunación revalidada', priceCop: 70000, species: 'dog', modality: 'both' });
  assert.equal(published.status, 201);
  ids.service = published.body.id;

  const catalog = await call(tokens.clinic, 'GET', '/api/provider/offerings');
  assert.ok(JSON.stringify(catalog.body).includes(ids.service));
  const profile = await call(tokens.owner, 'GET', `/api/providers/${ids.clinic}`);
  assert.equal(profile.status, 200);
  const onProfile = profile.body.services.find(({ id }) => id === ids.service);
  assert.equal(onProfile.name, 'Vacunación revalidada');
  const search = await call(tokens.owner, 'GET', `/api/search?q=${encodeURIComponent('vacunación revalidada')}`);
  const found = search.body.results.find(({ id }) => id === ids.service);
  assert.deepEqual({ kind: found.kind, priceCop: found.priceCop, species: found.species, modality: found.modality, provider: found.provider.id },
    { kind: 'service', priceCop: 70000, species: 'dog', modality: 'both', provider: ids.clinic });
});

test('US-013 AC-033: a published product appears in the catalog, on the public profile and in search (with and without the species filter)', { skip }, async () => {
  const published = await call(tokens.clinic, 'POST', '/api/provider/products', { name: 'Arena revalidada', priceCop: 30000, species: 'cat' });
  assert.equal(published.status, 201);
  const productId = published.body.id;

  assert.ok(JSON.stringify((await call(tokens.clinic, 'GET', '/api/provider/offerings')).body).includes(productId));
  const profile = await call(tokens.owner, 'GET', `/api/providers/${ids.clinic}`);
  assert.ok(profile.body.products.some(({ id }) => id === productId));
  const q = encodeURIComponent('arena revalidada');
  for (const filter of ['', '&species=all', '&species=cat']) {
    const search = await call(tokens.owner, 'GET', `/api/search?q=${q}${filter}`);
    assert.ok(search.body.results.some(({ id, kind }) => id === productId && kind === 'product'), filter || 'no filter');
  }
  const dogOnly = await call(tokens.owner, 'GET', `/api/search?q=${q}&species=dog`);
  assert.ok(!dogOnly.body.results.some(({ id }) => id === productId));
});

test('US-009 AC-025 / AC-026: slots are offered only within the days and hours defined; none without hours', { skip }, async () => {
  const saved = await call(tokens.clinic, 'PUT', '/api/provider/working-hours', week({ 2: [9, 11], 4: [14, 16] }));
  assert.equal(saved.status, 200);
  const slots = await slotsOf(ids.service);
  assert.deepEqual(Object.entries(slots).filter(([, list]) => list.length), [
    ['2026-10-13', ['2026-10-13T09:00:00-05:00', '2026-10-13T10:00:00-05:00']],
    ['2026-10-15', ['2026-10-15T14:00:00-05:00', '2026-10-15T15:00:00-05:00']],
  ]);

  const idleService = await call(tokens.idle, 'POST', '/api/provider/services', { name: 'Consulta sin horario', priceCop: 40000, species: 'dog', modality: 'clinic' });
  const idleSlots = await slotsOf(idleService.body.id);
  assert.equal(Object.values(idleSlots).flat().length, 0);
  const booking = await call(tokens.owner, 'POST', '/api/owner/appointments', { serviceId: idleService.body.id, petId: ids.pet, startsAt: '2026-10-13T09:00:00-05:00', modality: 'clinic' });
  assert.equal(booking.status, 409);
  assert.deepEqual(booking.body, { code: 'SLOT_UNAVAILABLE' });
});

test('US-019 AC-047 / US-020 AC-052: booked clinic and home appointments appear at once for the owner and the provider, with the address', { skip }, async () => {
  const clinicVisit = await call(tokens.owner, 'POST', '/api/owner/appointments', { serviceId: ids.service, petId: ids.pet, startsAt: '2026-10-13T09:00:00-05:00', modality: 'clinic' });
  assert.equal(clinicVisit.status, 201);
  assert.equal(clinicVisit.body.status, 'scheduled');
  ids.clinicVisit = clinicVisit.body.id;
  const homeVisit = await call(tokens.owner, 'POST', '/api/owner/appointments', { serviceId: ids.service, petId: ids.pet, startsAt: '2026-10-15T14:00:00-05:00', modality: 'home', visitAddress: 'Carrera 50 # 12-34, apto 201' });
  assert.equal(homeVisit.status, 201);
  ids.homeVisit = homeVisit.body.id;

  const owner = (await call(tokens.owner, 'GET', '/api/owner/appointments')).body.appointments;
  assert.equal(owner.find(({ id }) => id === ids.clinicVisit).status, 'scheduled');
  assert.equal(owner.find(({ id }) => id === ids.homeVisit).place.address, 'Carrera 50 # 12-34, apto 201');

  const provider = (await call(tokens.clinic, 'GET', '/api/provider/appointments')).body.appointments;
  const clinicSide = provider.find(({ id }) => id === ids.clinicVisit);
  assert.equal(clinicSide.status, 'scheduled');
  assert.equal(clinicSide.modality, 'clinic');
  const homeSide = provider.find(({ id }) => id === ids.homeVisit);
  assert.equal(homeSide.modality, 'home');
  assert.ok(JSON.stringify(homeSide).includes('Carrera 50 # 12-34, apto 201'));
});

test('US-009 AC-081: a change of hours cancels the appointments left outside and both parties see them cancelled', { skip }, async () => {
  const saved = await call(tokens.clinic, 'PUT', '/api/provider/working-hours', week({ 2: [9, 11] }));
  assert.equal(saved.status, 200);
  const owner = (await call(tokens.owner, 'GET', '/api/owner/appointments')).body.appointments;
  const provider = (await call(tokens.clinic, 'GET', '/api/provider/appointments')).body.appointments;
  for (const list of [owner, provider]) {
    assert.equal(list.find(({ id }) => id === ids.homeVisit).status, 'cancelled');
    assert.equal(list.find(({ id }) => id === ids.clinicVisit).status, 'scheduled');
  }
});
