// Plain PostgreSQL connection (used by the setup / seed scripts and by any raw SQL you write).
// The Prisma client lives in prisma.ts.
import 'dotenv/config';
import { Client, Pool } from 'pg';

export function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is missing. Copy .env.example to .env and fill in your password.');
  }
  return url;
}

/** One single connection (setup scripts). Remember to call client.end(). */
export function createClient(): Client {
  return new Client({ connectionString: getDatabaseUrl() });
}

let pool: Pool | undefined;

/** Shared connection pool for raw SQL inside the app. */
export function getPool(): Pool {
  if (!pool) pool = new Pool({ connectionString: getDatabaseUrl() });
  return pool;
}
