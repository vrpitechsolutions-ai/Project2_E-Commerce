// Builds the database:  npm run setup   (creates the 77 tables)
//                       npm run reset   (DELETES everything in the database, then rebuilds it)
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const args = new Set(process.argv.slice(2));
const url = process.env.DATABASE_URL ?? '';
if (!url) {
  console.error('DATABASE_URL is missing. Copy .env.example to .env and fill it in.');
  process.exit(1);
}
const read = (name) => readFileSync(fileURLToPath(new URL(name, import.meta.url)), 'utf8');

const client = new pg.Client({ connectionString: url });
try {
  await client.connect();
} catch (err) {
  console.error(`Could not connect to PostgreSQL: ${err.message}`);
  console.error('Check that PostgreSQL is running, the database exists, and DATABASE_URL has the right password.');
  process.exit(1);
}

const { rows: [{ db }] } = await client.query('SELECT current_database() AS db');
const tableCount = async () =>
  (await client.query("SELECT count(*)::int AS n FROM pg_tables WHERE schemaname = 'public' OR schemaname ~ '^m[0-9]{2}_'")).rows[0].n;

try {
  if (args.has('--reset')) {
    if (!args.has('--yes') || process.env.APP_ENV === 'production') {
      console.error('Reset refused (needs --yes, and never runs when APP_ENV=production).');
      process.exit(1);
    }
    console.log(`Deleting everything in database "${db}" ...`);
    // also removes the m01_... schemas of an older version of this database
    const { rows } = await client.query("SELECT nspname FROM pg_namespace WHERE nspname ~ '^m[0-9]{2}_'");
    for (const r of rows) await client.query(`DROP SCHEMA "${r.nspname}" CASCADE`);
    await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
    await client.query(`DO $$ BEGIN EXECUTE format('ALTER DATABASE %I RESET search_path', current_database()); EXCEPTION WHEN insufficient_privilege THEN NULL; END $$`);
  } else if ((await tableCount()) > 0) {
    console.error(`Database "${db}" already has tables, so nothing was changed.`);
    console.error('Run "npm run reset" if you want to delete everything and start again.');
    process.exit(1);
  }

  await client.query(read('schema.sql'));
  console.log(`Created ${await tableCount()} tables in "${db}".`);
} catch (err) {
  console.error('Failed:', err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
