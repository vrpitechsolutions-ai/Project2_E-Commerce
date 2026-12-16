// FORGOT PASSWORD by EMAIL LINK.
//
//  Flow:  user enters email  ->  gets a link by email  ->  opens it  ->  enters new password + confirm.
//
//  1. Only an email address is accepted (not a mobile number).
//  2. The request ALWAYS answers with the same message, whether the account exists or not.
//  3. Max 3 reset emails per account per hour and 10 per IP per hour (extra ones are ignored silently / 429).
//  4. Only 'active' accounts receive a link.
//  5. The link holds a long random token (256 bits). Only its hash is stored. It works once and
//     expires after 30 minutes.
//  6. Asking for a new link cancels every older link.
//  7. New password: policy check + must differ from the current password + must match the confirm field.
//     A rejected password does NOT use up the link, so the user can try again.
//  8. After a reset: link used up, ALL devices signed out, lock cleared, user told by email, audit entry written.
import { config } from '../config.js';
import { pool, withTx } from '../db.js';
import { apiError } from '../errors.js';
import { hashPassword, hashToken, newToken, verifyPassword } from '../security.js';
import { ValueError, checkPasswordPolicy, maskIdentifier, parseEmail } from '../validators.js';
import { audit } from './audit.js';
import { findUser, findUserById } from './authService.js';

export const GENERIC_MESSAGE = 'If an account exists for this email address, we have sent a password reset link to it.';

export const buildLink = (token) => `${config.frontendUrl.replace(/\/+$/, '')}/reset-password?token=${token}`;

/** Returns { address, token }. token is null when no email must be sent. */
export async function requestLink({ email, ip }) {
  let address;
  try {
    address = parseEmail(email);
  } catch (e) {
    if (e instanceof ValueError) throw apiError(422, 'invalid_email', e.message);
    throw e;
  }

  const now = new Date();
  const hourAgo = new Date(now.getTime() - 3_600_000);

  return withTx(async (db) => {
    if (ip) { // 3 (IP)
      const { rows } = await db.query(
        `SELECT count(*)::int AS n FROM audit_logs
         WHERE action = 'password.reset_link_requested' AND ip_address = $1 AND created_at > $2`,
        [ip, hourAgo],
      );
      if (rows[0].n >= config.forgotPerIpPerHour) {
        throw apiError(429, 'too_many_attempts', 'Too many requests. Please try again later.', {
          headers: { 'Retry-After': '3600' },
        });
      }
    }
    await audit(db, 'password.reset_link_requested', { ip, details: { email: maskIdentifier('email', address) } });

    const user = await findUser(db, 'email', address);
    if (!user || user.status !== 'active') return { address, token: null }; // 4

    const { rows } = await db.query(
      'SELECT count(*)::int AS n FROM password_resets WHERE user_id = $1 AND created_at > $2',
      [user.id, hourAgo],
    );
    if (rows[0].n >= config.forgotPerEmailPerHour) return { address, token: null }; // 3 (account, silent)

    await db.query('UPDATE password_resets SET used_at = $2 WHERE user_id = $1 AND used_at IS NULL', [user.id, now]); // 6
    const token = newToken(32); // 5
    await db.query(
      'INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES ($1,$2,$3)',
      [user.id, hashToken(token), new Date(now.getTime() + config.resetTokenMinutes * 60_000)],
    );
    return { address, token };
  });
}

async function loadValidReset(db, token, { lock = false } = {}) {
  const bad = () => apiError(400, 'invalid_reset_link', 'This reset link is invalid or has expired. Please request a new one.');
  const { rows } = await db.query(
    `SELECT * FROM password_resets WHERE token_hash = $1 ${lock ? 'FOR UPDATE' : ''}`,
    [hashToken(token)],
  );
  const reset = rows[0];
  if (!reset || reset.used_at !== null || reset.expires_at <= new Date()) throw bad();
  const user = await findUserById(db, reset.user_id);
  if (!user || user.status !== 'active') throw bad();
  return { reset, user };
}

/** Called when the reset page opens, so it can say 'link expired' before the user types anything.
 *  Returns the masked email. */
export async function validateToken({ token }) {
  const { user } = await loadValidReset(pool, token);
  return maskIdentifier('email', user.email ?? '');
}

/** Returns the user's email so the caller can send the 'password changed' notice. */
export async function resetPassword({ token, newPassword, ip }) {
  const now = new Date();
  return withTx(async (db) => {
    const { reset, user } = await loadValidReset(db, token, { lock: true });

    const problems = checkPasswordPolicy(newPassword, { email: user.email, phone: user.phone }); // 7
    if (problems.length) throw apiError(422, 'weak_password', 'Choose a stronger password', { problems });
    if (user.password_hash && (await verifyPassword(user.password_hash, newPassword))) {
      throw apiError(422, 'same_password', 'Your new password must be different from the current one');
    }

    await db.query(
      'UPDATE users SET password_hash = $2, failed_login_count = 0, locked_until = NULL, updated_at = now() WHERE id = $1',
      [user.id, await hashPassword(newPassword)],
    ); // 8
    await db.query('UPDATE password_resets SET used_at = $2 WHERE id = $1', [reset.id, now]);
    await db.query('UPDATE password_resets SET used_at = $2 WHERE user_id = $1 AND used_at IS NULL', [user.id, now]);
    await db.query('UPDATE sessions SET revoked_at = $2 WHERE user_id = $1 AND revoked_at IS NULL', [user.id, now]);
    await audit(db, 'password.reset_completed', {
      actorId: user.id, actorRole: user.role, entityType: 'user', entityId: user.id, ip,
    });
    return user.email ?? '';
  });
}
