// US-004 to US-007 against PostgreSQL through the HTTP API (P06.4 validation, 2026-11-29): add, list,
// edit and remove pets with the real migrations, owner isolation, and the effect of a removal on
// booking (AC-021, AC-022) and on the appointments seen by both parties (AC-079, BR-034, BR-035).
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { createApp } from '../src/application.js';
import { migrate } from '../src/db/migrator.js';
import { hashSessionToken } from '../src/modules/identity/sessions.js';
import { createPetsRouter } from '../src/modules/pets/owner-pet.js';
import { createBookingRouter } from '../src/modules/scheduling/booking.js';
import { fixedClock, startApp, testConfig } from './helpers.js';

const url = process.env.TEST_DATABASE_URL;
const skip = url ? false : 'TEST_DATABASE_URL is not set (database test NOT_RUN)';
const schema = `vetcare_pets_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const NOW = new Date('2026-10-12T12:00:00Z'); // Monday 07:00 in Bogotá
const J = { origin: 'https://vetcare.test', 'content-type': 'application/json' };
const tokens = { owner: 'pets-test-owner', other: 'pets-test-other-owner', single: 'pets-test-single-owner', provider: 'pets-test-provider' };
let admin;
let pool;
let app;
let schemaCreated = false;
const ids = {};

async function addAccount(type, name, token) {
  const account = await admin.query(
    `INSERT INTO account (account_type, name, email, password_hash) VALUES ($1, $2, $3, 'test-hash') RETURNING id`,
    [type, name, `${randomUUID()}@example.test`],
  );
  await admin.query(
    `INSERT INTO session (token_hash, account_id, created_at, last_seen_at, absolute_expires_at)
     VALUES ($1, $2, $3, $3, $4)`,
    [hashSessionToken(token), account.rows[0].id, new Date('2026-10-12T11:55:00Z'), new Date('2026-10-12T20:00:00Z')],
  );
  return account.rows[0].id;
}

async function addPet(ownerId, name, species) {
  const pet = await admin.query(
    `INSERT INTO pet (owner_id, name, species, breed, age_years) VALUES ($1, $2, $3, 'Criollo', 2) RETURNING id`,
    [ownerId, name, species],
  );
  return pet.rows[0].id;
}

async function addAppointment(ownerId, petId, startsAt) {
  const result = await admin.query(
    `INSERT INTO appointment (owner_id, pet_id, service_id, provider_id, provider_capacity, starts_at, modality)
     VALUES ($1, $2, $3, $4, 'clinic', $5, 'clinic') RETURNING id`,
    [ownerId, petId, ids.service, ids.provider, startsAt],
  );
  return result.rows[0].id;
}

before(async () => {
  if (skip) return;
  admin = new pg.Client({ connectionString: url });
  await admin.connect();
  await admin.query(`CREATE SCHEMA ${schema}`);
  schemaCreated = true;
  await admin.query(`SET search_path TO ${schema}`);
  await migrate(admin, migrationsDir);
  pool = new pg.Pool({ connectionString: url, options: `-c search_path=${schema}`, max: 3 });

  ids.owner = await addAccount('owner', 'Pets Owner', tokens.owner);
  ids.other = await addAccount('owner', 'Other Owner', tokens.other);
  ids.single = await addAccount('owner', 'Single Pet Owner', tokens.single);
  ids.provider = await addAccount('provider', 'Clínica Pets', tokens.provider);
  await admin.query(
    `INSERT INTO provider_profile (provider_id, provider_type, public_name, contact_email, address)
     VALUES ($1, 'clinic', 'Clínica Pets', 'clinica@example.test', 'Calle 5 # 10-20')`,
    [ids.provider],
  );
  await admin.query('INSERT INTO working_hours (provider_id, weekday, start_hour, end_hour) VALUES ($1, 2, 9, 12)', [ids.provider]);
  const service = await admin.query(
    `INSERT INTO offering (provider_id, provider_type, kind, name, price_cop, species, modality)
     VALUES ($1, 'clinic', 'service', 'Consulta', 50000, 'dog', 'clinic') RETURNING id`,
    [ids.provider],
  );
  ids.service = service.rows[0].id;

  ids.nala = await addPet(ids.owner, 'Nala', 'dog');
  ids.rocky = await addPet(ids.owner, 'Rocky', 'dog');
  ids.otherPet = await addPet(ids.other, 'Toby', 'dog');
  ids.singlePet = await addPet(ids.single, 'Luna', 'dog');
  ids.nalaFuture = await addAppointment(ids.owner, ids.nala, '2026-10-13T15:00:00Z');
  ids.nalaPast = await addAppointment(ids.owner, ids.nala, '2026-10-12T11:00:00Z');
  ids.rockyFuture = await addAppointment(ids.owner, ids.rocky, '2026-10-13T16:00:00Z');

  app = await startApp(createApp({
    config: testConfig(),
    db: pool,
    clock: fixedClock(NOW),
    modules: [{ createRouter: createPetsRouter }, { createRouter: createBookingRouter }],
  }));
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

const headers = (token) => ({ cookie: `vetcare_session=${token}`, ...J });
const call = async (token, method, path, body) => {
  const response = await app.request(path, { method, headers: headers(token), ...(body ? { body: JSON.stringify(body) } : {}) });
  return { status: response.status, body: response.status === 204 ? null : await response.json() };
};
const listPets = async (token) => (await call(token, 'GET', '/api/owner/pets')).body.pets;
const book = (token, petId, startsAt) => call(token, 'POST', '/api/owner/appointments', { serviceId: ids.service, petId, startsAt });

test('AC-014 / AC-016: a new pet with the mandatory fields is added and listed with its registered data', { skip }, async () => {
  const created = await call(tokens.owner, 'POST', '/api/owner/pets', { name: ' Michi ', species: 'cat', breed: 'Siamés', ageYears: 0, weightKg: 3.5, heightCm: 25 });
  assert.equal(created.status, 201);
  assert.deepEqual({ ...created.body, id: undefined }, { id: undefined, name: 'Michi', species: 'cat', breed: 'Siamés', ageYears: 0, weightKg: 3.5, heightCm: 25 });
  ids.michi = created.body.id;

  const pets = await listPets(tokens.owner);
  assert.deepEqual(pets.map(({ name }) => name), ['Nala', 'Rocky', 'Michi']);
  assert.deepEqual(pets.find(({ id }) => id === ids.michi), created.body);
  assert.deepEqual(pets.find(({ id }) => id === ids.nala), { id: ids.nala, name: 'Nala', species: 'dog', breed: 'Criollo', ageYears: 2 });
});

test('AC-015 / AC-078: a pet with a missing mandatory field or another species is not added', { skip }, async () => {
  const before = (await listPets(tokens.owner)).length;
  const base = { name: 'Firulais', species: 'dog', breed: 'Pug', ageYears: 4 };
  for (const field of ['name', 'species', 'breed', 'ageYears']) {
    const { [field]: _omitted, ...input } = base;
    const response = await call(tokens.owner, 'POST', '/api/owner/pets', input);
    assert.equal(response.status, 422, field);
    assert.deepEqual(response.body, { code: 'VALIDATION_FAILED', fields: [{ field, reason: 'REQUIRED' }] }, field);
  }
  for (const species of ['bird', 'rabbit', 'Dog']) {
    const response = await call(tokens.owner, 'POST', '/api/owner/pets', { ...base, species });
    assert.deepEqual(response.body, { code: 'VALIDATION_FAILED', fields: [{ field: 'species', reason: 'NOT_ALLOWED' }] });
  }
  assert.equal((await listPets(tokens.owner)).length, before);
});

test('AC-018 / NFR-002: each owner sees and changes only their own pets', { skip }, async () => {
  assert.deepEqual((await listPets(tokens.other)).map(({ id }) => id), [ids.otherPet]);
  const edit = await call(tokens.other, 'PUT', `/api/owner/pets/${ids.nala}`, { name: 'Robada', species: 'dog', breed: 'Criollo', ageYears: 2 });
  assert.equal(edit.status, 404);
  const removal = await call(tokens.other, 'DELETE', `/api/owner/pets/${ids.nala}`);
  assert.equal(removal.status, 404);
  const stored = await admin.query('SELECT name, removed_at FROM pet WHERE id = $1', [ids.nala]);
  assert.deepEqual(stored.rows[0], { name: 'Nala', removed_at: null });
  const provider = await call(tokens.provider, 'GET', '/api/owner/pets');
  assert.equal(provider.status, 404);
  const anonymous = await app.request('/api/owner/pets');
  assert.equal(anonymous.status, 401);
});

test('AC-019 / AC-020: an edit is saved and shown; an empty mandatory field is rejected without saving', { skip }, async () => {
  const saved = await call(tokens.owner, 'PUT', `/api/owner/pets/${ids.rocky}`, { name: 'Rocky II', species: 'dog', breed: 'Labrador', ageYears: 5, weightKg: 30.2 });
  assert.equal(saved.status, 200);
  assert.deepEqual(saved.body, { id: ids.rocky, name: 'Rocky II', species: 'dog', breed: 'Labrador', ageYears: 5, weightKg: 30.2 });
  assert.deepEqual((await listPets(tokens.owner)).find(({ id }) => id === ids.rocky), saved.body);

  for (const field of ['name', 'breed']) {
    const response = await call(tokens.owner, 'PUT', `/api/owner/pets/${ids.rocky}`, { ...saved.body, id: undefined, [field]: '   ' });
    assert.deepEqual(response.body, { code: 'VALIDATION_FAILED', fields: [{ field, reason: 'REQUIRED' }] });
  }
  const noAge = await call(tokens.owner, 'PUT', `/api/owner/pets/${ids.rocky}`, { name: 'Rocky II', species: 'dog', breed: 'Labrador', ageYears: '' });
  assert.deepEqual(noAge.body, { code: 'VALIDATION_FAILED', fields: [{ field: 'ageYears', reason: 'REQUIRED' }] });
  assert.deepEqual((await listPets(tokens.owner)).find(({ id }) => id === ids.rocky), saved.body);
});

test('AC-021 / AC-079 / EDGE-011: removing a pet hides it, cancels only its upcoming appointments and keeps them visible as cancelled', { skip }, async () => {
  const removal = await call(tokens.owner, 'DELETE', `/api/owner/pets/${ids.nala}`);
  assert.equal(removal.status, 200);
  assert.deepEqual(removal.body, { removed: true, cancelledAppointments: 1 });

  assert.ok(!(await listPets(tokens.owner)).some(({ id }) => id === ids.nala));
  const ownerAppointments = (await call(tokens.owner, 'GET', '/api/owner/appointments')).body.appointments;
  const byId = Object.fromEntries(ownerAppointments.map((item) => [item.id, item]));
  assert.equal(byId[ids.nalaFuture].status, 'cancelled');
  assert.equal(byId[ids.nalaFuture].pet.name, 'Nala');
  assert.equal(byId[ids.nalaPast].status, 'scheduled');
  assert.equal(byId[ids.rockyFuture].status, 'scheduled');
  const providerAppointments = (await call(tokens.provider, 'GET', '/api/provider/appointments')).body.appointments;
  assert.equal(providerAppointments.find(({ id }) => id === ids.nalaFuture).status, 'cancelled');
  assert.equal(providerAppointments.find(({ id }) => id === ids.rockyFuture).status, 'scheduled');

  const context = (await call(tokens.owner, 'GET', `/api/services/${ids.service}/booking-context?weekStart=2026-10-12`)).body;
  assert.ok(!context.eligiblePetIds.includes(ids.nala));
  assert.ok(context.eligiblePetIds.includes(ids.rocky));
  const booking = await book(tokens.owner, ids.nala, '2026-10-13T09:00:00-05:00');
  assert.equal(booking.status, 404);
  const again = await call(tokens.owner, 'DELETE', `/api/owner/pets/${ids.nala}`);
  assert.equal(again.status, 404);
  const edit = await call(tokens.owner, 'PUT', `/api/owner/pets/${ids.nala}`, { name: 'Nala', species: 'dog', breed: 'Criollo', ageYears: 2 });
  assert.equal(edit.status, 404);
});

test('AC-022 / AC-017 / BR-004 / BR-005: the last pet can be removed, the list is empty and booking needs a new pet', { skip }, async () => {
  const removal = await call(tokens.single, 'DELETE', `/api/owner/pets/${ids.singlePet}`);
  assert.deepEqual(removal.body, { removed: true, cancelledAppointments: 0 });
  assert.deepEqual(await listPets(tokens.single), []);

  const context = (await call(tokens.single, 'GET', `/api/services/${ids.service}/booking-context?weekStart=2026-10-12`)).body;
  assert.equal(context.ownerHasPets, false);
  const blocked = await book(tokens.single, ids.singlePet, '2026-10-13T09:00:00-05:00');
  assert.equal(blocked.status, 422);
  assert.deepEqual(blocked.body, { code: 'NO_PETS' });

  const added = await call(tokens.single, 'POST', '/api/owner/pets', { name: 'Kira', species: 'dog', breed: 'Beagle', ageYears: 1 });
  const booked = await book(tokens.single, added.body.id, '2026-10-13T09:00:00-05:00');
  assert.equal(booked.status, 201);
  assert.equal(booked.body.pet.name, 'Kira');
});
