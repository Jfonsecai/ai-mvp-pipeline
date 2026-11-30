// Creates the isolated schema of the QA browser suite and applies the real migrations. No data is
// seeded here: each test signs up its own accounts through the API.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { migrate } from '../../../../src/db/migrator.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');

export default async function qaGlobalSetup() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('TEST_DATABASE_URL (a throwaway database) is required for the QA browser suite.');
  const schema = process.env.VETCARE_E2E_SCHEMA;
  if (!/^vetcare_e2e_[a-f0-9]{12}$/.test(schema ?? '')) throw new Error('Missing isolated schema name.');
  const admin = new pg.Client({ connectionString: url });
  await admin.connect();
  try {
    await admin.query(`CREATE SCHEMA ${schema}`);
    const database = new pg.Client({ connectionString: url, options: `-c search_path=${schema}` });
    await database.connect();
    try {
      await migrate(database, join(root, 'migrations'));
    } finally {
      await database.end();
    }
  } catch (error) {
    await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    throw error;
  } finally {
    await admin.end();
  }
}
