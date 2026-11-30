// Search by provider name (P02-ASM-013 as amended 2026-11-29, AC-038, BR-042) against PostgreSQL:
// the typed search (IF-007), the voice search (IF-041) and the assistant's offering answers (IF-042)
// all match the text against the offering name OR the provider's public name, with the same results.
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
const schema = `vetcare_provsearch_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const NOW = new Date('2026-10-12T12:00:00Z');
const OWNER = { cookie: 'vetcare_session=provsearch-owner' };
const POST = { ...OWNER, origin: 'https://vetcare.test', 'content-type': 'application/json' };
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
  if (token) {
    await admin.query(
      `INSERT INTO session (token_hash, account_id, created_at, last_seen_at, absolute_expires_at) VALUES ($1, $2, $3, $3, $4)`,
      [hashSessionToken(token), account.rows[0].id, new Date('2026-10-12T11:55:00Z'), new Date('2026-10-12T20:00:00Z')],
    );
  }
  return account.rows[0].id;
}

async function addProvider(type, name) {
  const id = await addAccount('provider', name);
  await admin.query(
    `INSERT INTO provider_profile (provider_id, provider_type, public_name, contact_email, address) VALUES ($1, $2, $3, $4, $5)`,
    [id, type, name, `${randomUUID()}@example.test`, type === 'clinic' ? 'Calle 9 # 1-2' : null],
  );
  return id;
}

async function addService(providerId, providerType, name, species, { removed = false } = {}) {
  await admin.query(
    `INSERT INTO offering (provider_id, provider_type, kind, name, price_cop, species, modality, removed_at)
     VALUES ($1, $2, 'service', $3, 40000, $4, 'home', $5)`,
    [providerId, providerType, name, species, removed ? NOW : null],
  );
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

  await addAccount('owner', 'Provider Search Owner', 'provsearch-owner');
  ids.patitas = await addProvider('clinic', 'Clínica Patitas');
  ids.huesos = await addProvider('independent', 'Dr. Huesos');
  ids.percent = await addProvider('independent', 'Vet 100% Norte');
  await addService(ids.patitas, 'clinic', 'Vacunación', 'dog');
  await addService(ids.patitas, 'clinic', 'Baño medicado', 'cat');
  await addService(ids.patitas, 'clinic', 'Servicio retirado', 'dog', { removed: true });
  await addService(ids.huesos, 'independent', 'Consulta a domicilio', 'dog');
  await addService(ids.huesos, 'independent', 'Desparasitación Patitas Felices', 'cat');
  await addService(ids.percent, 'independent', 'Control general', 'dog');

  app = await startApp(createApp({ config: testConfig(), db: pool, clock: fixedClock(NOW), modules }));
});

after(async () => {
  if (skip) return;
  await app?.close();
  await pool?.end();
  if (schemaCreated) {
    await admin.query('SET search_path TO public');
    await admin.query(`DROP SCHEMA ${schema} CASCADE`);
  }
  await admin.end();
});

async function typed(q, species) {
  const query = new URLSearchParams({ q, ...(species ? { species } : {}) });
  const response = await app.request(`/api/search?${query}`, { headers: OWNER });
  assert.equal(response.status, 200);
  return (await response.json()).results;
}

const names = (results) => results.map((r) => `${r.name} | ${r.provider.name}`).sort();

test('AC-038 (amended): the provider name matches, without accents or case; removed offerings stay out', { skip }, async () => {
  assert.deepEqual(names(await typed('clinica PATITAS')), [
    'Baño medicado | Clínica Patitas',
    'Vacunación | Clínica Patitas',
  ]);
  assert.deepEqual(names(await typed('huesos')), ['Consulta a domicilio | Dr. Huesos', 'Desparasitación Patitas Felices | Dr. Huesos']);
});

test('provider-name and offering-name matches are combined once each', { skip }, async () => {
  // "patitas" is the clinic's name and also part of an offering of another provider.
  assert.deepEqual(names(await typed('patitas')), [
    'Baño medicado | Clínica Patitas',
    'Desparasitación Patitas Felices | Dr. Huesos',
    'Vacunación | Clínica Patitas',
  ]);
});

test('AC-086 still applies: a provider-name match is also filtered by species', { skip }, async () => {
  assert.deepEqual(names(await typed('patitas', 'dog')), ['Vacunación | Clínica Patitas']);
});

test('LIKE metacharacters in the text match provider names literally', { skip }, async () => {
  assert.deepEqual(names(await typed('100%')), ['Control general | Vet 100% Norte']);
  assert.deepEqual(await typed('1_0'), []);
});

test('BR-042: a spoken provider name gives exactly the typed results', { skip }, async () => {
  const response = await app.request('/api/search/voice', {
    method: 'POST', headers: POST, body: JSON.stringify({ transcript: 'busco clínica patitas' }),
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.query, 'clínica patitas');
  assert.deepEqual(body.results, await typed('clínica patitas'));
  assert.equal(body.results.length, 2);
});

test('BR-042 / FR-045: the assistant answers offering questions by provider name with the same matching', { skip }, async () => {
  const response = await app.request('/api/assistant/messages', {
    method: 'POST', headers: POST, body: JSON.stringify({ text: '¿Qué servicios ofrece Clínica Patitas?' }),
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.intent, 'offerings');
  assert.equal(body.total, 2);
  assert.ok(body.items.every((item) => item.target.providerId === ids.patitas));
});

test('known limit: the assistant drops periods, so "Dr. Huesos" is searched as "Dr Huesos" and not found', { skip }, async () => {
  const response = await app.request('/api/assistant/messages', {
    method: 'POST', headers: POST, body: JSON.stringify({ text: '¿Qué servicios ofrece Dr. Huesos?' }),
  });
  assert.equal((await response.json()).intent, 'no_match');
  assert.deepEqual(await typed('Dr Huesos'), []);
});
