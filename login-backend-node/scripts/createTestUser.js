// Creates demo users so you can test login before the Register module exists.
// Run:  npm run create-test-user
import { pool } from '../src/db.js';
import { hashPassword } from '../src/security.js';

const DEMO_PASSWORD = 'Sovereign@2025';
const USERS = [
  ['SOV-8821-IN', 'member', 'Vikramaditya Singhania', 'Vikramaditya S.', 'Managing Patron',
    'vikramaditya@example.com', '+919820188921', 'private'],
  ['STF-0001', 'super_admin', 'Alexander Vance', 'Alexander V.', 'Chief Custodial Architect',
    'alexander.vance@example.com', '+919800000001', null],
];

for (const [publicId, role, name, shortName, title, email, phone, tier] of USERS) {
  const exists = await pool.query('SELECT 1 FROM users WHERE lower(email) = $1', [email]);
  if (exists.rowCount) {
    console.log('exists:', email);
    continue;
  }
  await pool.query(
    `INSERT INTO users (public_id, role_id, full_name, display_name, title, email, phone, membership_tier,
                        kyc_tier, kyc_status, status, password_hash)
     VALUES ($1, (SELECT id FROM roles WHERE name = $2), $3, $4, $5, $6, $7, $8, 2, 'verified', 'active', $9)`,
    [publicId, role, name, shortName, title, email, phone, tier, await hashPassword(DEMO_PASSWORD)],
  );
  console.log('created:', email, '/', phone);
}
console.log('Demo password for both:', DEMO_PASSWORD);
await pool.end();
