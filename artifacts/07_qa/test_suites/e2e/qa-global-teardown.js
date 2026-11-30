// Drops the isolated schema of the QA browser suite.
import pg from 'pg';

export default async function qaGlobalTeardown() {
  const url = process.env.TEST_DATABASE_URL;
  const schema = process.env.VETCARE_E2E_SCHEMA;
  if (!url || !/^vetcare_e2e_[a-f0-9]{12}$/.test(schema ?? '')) return;
  const admin = new pg.Client({ connectionString: url });
  await admin.connect();
  try {
    await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
  } finally {
    await admin.end();
  }
}
