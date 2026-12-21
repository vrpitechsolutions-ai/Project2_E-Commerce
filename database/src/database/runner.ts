// The build logic. It walks src/modules in order:
//   01-reference/ 01-access-roles/ tables.sql + essential.sql   ... and so on.
// Folder order = run order, so the numbers in the folder names matter.
import fs from 'node:fs';
import path from 'node:path';
import type { Client } from 'pg';

const MODULES_DIR = path.join(__dirname, '..', 'modules');
const SQL_DIR = path.join(__dirname, 'sql');

const dirs = (p: string) =>
  fs.readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory() && /^\d\d-/.test(d.name)).map((d) => d.name).sort();

/**
 * The file called `name` in every sub-category folder, in run order (missing files are skipped).
 *   tables.sql    - the tables
 *   essential.sql - data the app cannot work without (roles, KYC tiers, membership tiers)
 */
export function moduleFiles(name: 'tables.sql' | 'essential.sql'): string[] {
  const out: string[] = [];
  for (const mod of dirs(MODULES_DIR)) {
    for (const sub of dirs(path.join(MODULES_DIR, mod))) {
      const file = path.join(MODULES_DIR, mod, sub, name);
      if (fs.existsSync(file)) out.push(file);
    }
  }
  return out;
}

/** Every file that creates the structure (schemas, tables, indexes, cheat-sheet view). */
export function schemaFiles(): string[] {
  return [path.join(SQL_DIR, '00-schemas.sql'), ...moduleFiles('tables.sql'), path.join(SQL_DIR, '99-catalog.sql')];
}

const rel = (f: string) => path.relative(path.join(__dirname, '..'), f).replace(/\\/g, '/');

async function runFiles(client: Client, files: string[], prefix: string[] = []) {
  await client.query('BEGIN');
  try {
    for (const p of prefix) await client.query(p);
    for (const file of files) {
      try {
        await client.query(fs.readFileSync(file, 'utf8'));
      } catch (err) {
        throw new Error(`${rel(file)}: ${(err as Error).message}`);
      }
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  }
}

const TABLE_FILTER = `(schemaname = 'public' OR schemaname ~ '^m[0-9]{2}_')`;

export async function countTables(client: Client): Promise<number> {
  const r = await client.query(`SELECT count(*)::int AS n FROM pg_tables WHERE ${TABLE_FILTER}`);
  return r.rows[0].n;
}

export async function countCategories(client: Client): Promise<number> {
  const r = await client.query(`SELECT count(DISTINCT schemaname)::int AS n FROM pg_tables WHERE schemaname ~ '^m[0-9]{2}_'`);
  return r.rows[0].n;
}

/** Deletes EVERYTHING (all category schemas + public). */
export async function dropEverything(client: Client): Promise<void> {
  const r = await client.query(`SELECT nspname FROM pg_namespace WHERE nspname ~ '^m[0-9]{2}_'`);
  for (const row of r.rows) await client.query(`DROP SCHEMA "${row.nspname}" CASCADE`);
  await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
}

export async function buildSchema(client: Client): Promise<void> {
  await runFiles(client, schemaFiles());
}

const IST = `SET LOCAL timezone = 'Asia/Kolkata'`;

/** Roles, KYC tiers, membership tiers: needed in every database, real or demo. */
export async function loadEssential(client: Client): Promise<void> {
  await runFiles(client, moduleFiles('essential.sql'), [IST]);
}
