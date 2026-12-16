// Creates the tables. Run once:  npm run init-db
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pool } from '../src/db.js';

const sqlFile = fileURLToPath(new URL('../db/001_auth_tables.sql', import.meta.url));
await pool.query(readFileSync(sqlFile, 'utf8'));
console.log('Tables created / already present.');
await pool.end();
