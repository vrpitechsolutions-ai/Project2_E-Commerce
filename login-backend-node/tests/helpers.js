import { randomBytes, randomInt } from 'node:crypto';
import request from 'supertest';
import app from '../src/app.js';
import { pool } from '../src/db.js';
import { hashPassword } from '../src/security.js';

export const PASSWORD = 'Sovereign@2025';
export const createdUserIds = [];

export const api = () => request(app);

/** Creates a user with random email/phone. Deleted automatically after each test. */
export async function makeUser({ role = 'member', status = 'active', password = PASSWORD, email, phone } = {}) {
  const tag = randomBytes(5).toString('hex');
  const finalEmail = email ?? `user_${tag}@example.com`;
  const finalPhone = phone ?? `+919${String(randomInt(0, 1_000_000_000)).padStart(9, '0')}`;
  const { rows } = await pool.query(
    `INSERT INTO users (public_id, role_id, full_name, display_name, email, phone, password_hash, status, kyc_tier, kyc_status)
     VALUES ($1, (SELECT id FROM roles WHERE name = $2), 'Test User', 'Test U.', $3, $4, $5, $6, 1, 'verified')
     RETURNING id`,
    [`TST-${tag}`, role, finalEmail, finalPhone, password ? await hashPassword(password) : null, status],
  );
  createdUserIds.push(rows[0].id);
  return { id: rows[0].id, email: finalEmail, phone: finalPhone, password };
}

export const login = (identifier, password, path = '/api/auth/login') =>
  api().post(path).send({ identifier, password });

export const authHeader = (token) => ({ Authorization: `Bearer ${token}` });
