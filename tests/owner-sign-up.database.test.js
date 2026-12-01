import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { createApp } from '../src/application.js';
import { migrate } from '../src/db/migrator.js';
import { createIdentityRouter } from '../src/modules/identity/sign-up.js';
import { startApp, testConfig } from './helpers.js';

const url = process.env.TEST_DATABASE_URL;
const skip = url ? false : 'TEST_DATABASE_URL is not set (database test NOT_RUN)';
const schema = `vetcare_owner_${randomUUID().replaceAll('-', '').slice(0, 12)}`;
const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
let admin;
let pool;

before(async () => {
  if (skip) return;
  admin = new pg.Client({ connectionString: url, options: `-c search_path=${schema}` });
  await admin.connect(); await admin.query(`CREATE SCHEMA ${schema}`); await admin.query(`SET search_path TO ${schema}`);
  await migrate(admin, migrationsDir);
  pool = new pg.Pool({ connectionString: url, options: `-c search_path=${schema}`, max: 3 });
});

after(async () => {
  if (skip) return;
  await pool.end(); await admin.query('SET search_path TO public'); await admin.query(`DROP SCHEMA ${schema} CASCADE`); await admin.end();
});

test('owner sign-up creates the first pet and rejects emails already used by either account type', { skip }, async () => {
  const email = `owner-${randomUUID()}@example.test`;
  const providerEmail = `provider-${randomUUID()}@example.test`;
  await admin.query(`INSERT INTO account (account_type, name, email, password_hash) VALUES ('provider', 'Vet', $1, 'provider-test-hash')`, [providerEmail]);
  const app = createApp({ config: testConfig(), db: pool, modules: [{ createRouter: createIdentityRouter }] });
  const server = await startApp(app);
  const send = (address) => server.request('/api/auth/sign-up/owner', { method: 'POST', headers: { Origin: 'https://vetcare.test', 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Owner', email: address, password: 'password1', pet: { name: 'Milo', species: 'cat', breed: 'Tabby', ageYears: 2 } }) });
  try {
    const created = await send(email);
    assert.equal(created.status, 201);
    assert.match(created.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Lax/);
    const accounts = await admin.query('SELECT account_type, password_hash FROM account WHERE email = $1 ORDER BY account_type', [email]);
    assert.deepEqual(accounts.rows.map((row) => row.account_type), ['owner']);
    assert.match(accounts.rows[0].password_hash, /^\$argon2id\$/);
    const pets = await admin.query(`SELECT p.name, p.species, p.breed, p.age_years, p.weight_kg, p.height_cm FROM pet p JOIN account a ON a.id = p.owner_id WHERE a.email = $1`, [email]);
    assert.deepEqual(pets.rows, [{ name: 'Milo', species: 'cat', breed: 'Tabby', age_years: 2, weight_kg: null, height_cm: null }]);
    const sessions = await admin.query('SELECT count(*)::int AS count FROM session s JOIN account a ON a.id = s.account_id WHERE a.email = $1', [email]);
    assert.equal(sessions.rows[0].count, 1);
    const duplicate = await send(email.toUpperCase());
    assert.equal(duplicate.status, 409);
    assert.deepEqual(await duplicate.json(), { code: 'DUPLICATE_EMAIL' });
    const crossTypeDuplicate = await send(providerEmail);
    assert.equal(crossTypeDuplicate.status, 409);
    assert.deepEqual(await crossTypeDuplicate.json(), { code: 'DUPLICATE_EMAIL' });
    assert.equal((await admin.query('SELECT 1 FROM account WHERE email = $1 AND account_type = $2', [providerEmail, 'owner'])).rowCount, 0);
    assert.equal((await admin.query('SELECT 1 FROM pet p JOIN account a ON a.id = p.owner_id WHERE a.email = $1', [providerEmail])).rowCount, 0);
  } finally { await server.close(); }
});
