// PostgreSQL connection.
import pg from 'pg';
import { config } from './config.js';

export const pool = new pg.Pool({ connectionString: config.databaseUrl, max: 10 });

export const query = (text, params) => pool.query(text, params);

/** Thrown inside withTx() to COMMIT the work done so far and THEN raise the error.
 *  Example: record a failed login, then answer 401. */
export class CommitThenThrow extends Error {
  constructor(error) {
    super(error.message);
    this.error = error;
  }
}

/** Runs fn(db) inside one database transaction. */
export async function withTx(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    if (err instanceof CommitThenThrow) {
      await client.query('COMMIT');
      throw err.error;
    }
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
