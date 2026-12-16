// Runs before/after every test. Tests use your real database (the one in .env),
// create their own random users, and delete them afterwards.
import { afterAll, afterEach, beforeEach } from 'vitest';
import { config } from '../src/config.js';
import { pool } from '../src/db.js';
import { notify } from '../src/notify.js';
import { createdUserIds } from './helpers.js';

const originalConfig = structuredClone(config);
const originalNotify = { ...notify };
const TEST_IP = '127.0.0.1'; // supertest connects from here

beforeEach(async () => {
  // generous limits by default; individual tests lower them when they test throttling
  Object.assign(config, structuredClone(originalConfig), {
    ipLoginLimit: 10_000,
    forgotPerIpPerHour: 10_000,
    devReturnResetLink: true,
    appEnv: 'development',
  });
  notify.sendResetLink = async () => {}; // never send real emails from tests
  notify.sendPasswordChanged = async () => {};
  await pool.query('DELETE FROM login_attempts WHERE ip_address = $1', [TEST_IP]);
  await pool.query('DELETE FROM audit_logs WHERE ip_address = $1', [TEST_IP]);
});

afterEach(async () => {
  Object.assign(config, structuredClone(originalConfig));
  Object.assign(notify, originalNotify);
  if (createdUserIds.length) {
    await pool.query('DELETE FROM users WHERE id = ANY($1)', [createdUserIds]);
    createdUserIds.length = 0;
  }
});

afterAll(async () => {
  await pool.end();
});
