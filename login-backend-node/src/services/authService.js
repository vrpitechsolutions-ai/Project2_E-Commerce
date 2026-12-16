// LOGIN rules. Read the numbered comments: they are the business conditions.
//
//  1. Identifier must be a valid email or a 10-digit Indian mobile number (+91).
//  2. Too many failed logins from one IP in 15 minutes  -> 429.
//  3. Account locked after 5 wrong passwords for 30 minutes -> 423 (even a correct password is refused).
//  4. Wrong password OR unknown user -> the SAME 401 message (no hint which one was wrong).
//  5. Correct password but wrong portal (member vs staff) -> same generic 401.
//  6. Correct password but account frozen/restricted/closed -> 403.
//  7. Success: reset the counters, store a session, return access + refresh tokens.
//  8. Refresh tokens rotate on every use. Re-using an old one = theft -> every session is revoked.
import { config } from '../config.js';
import { CommitThenThrow, query, withTx } from '../db.js';
import { apiError } from '../errors.js';
import {
  createAccessToken, hashPassword, hashToken, needsRehash, newToken, verifyPassword,
} from '../security.js';
import { STAFF_ROLES, ValueError, maskIdentifier, parseIdentifier } from '../validators.js';
import { audit, recordAttempt } from './audit.js';

const INVALID = ['invalid_credentials', 'Incorrect email/mobile number or password'];
const LOCKED_MESSAGE = 'Too many wrong attempts. Your account is locked temporarily.';

export async function findUser(db, kind, value) {
  const where = kind === 'email' ? 'lower(u.email) = $1' : 'u.phone = $1';
  const { rows } = await db.query(
    `SELECT u.*, r.name AS role FROM users u JOIN roles r ON r.id = u.role_id WHERE ${where}`,
    [value],
  );
  return rows[0] ?? null;
}

const scopeAllows = (role, scope) => (scope === 'member' ? role === 'member' : STAFF_ROLES.has(role));

export const userDict = (u) => ({
  id: u.id,
  public_id: u.public_id,
  full_name: u.full_name,
  display_name: u.display_name,
  title: u.title,
  email: u.email,
  phone: u.phone,
  membership_tier: u.membership_tier,
  kyc_tier: u.kyc_tier,
  kyc_status: u.kyc_status,
  role: u.role,
});

async function createSession(db, user, ip, userAgent) {
  const refresh = newToken();
  const now = new Date();
  const expires = new Date(now.getTime() + config.refreshTokenDays * 86_400_000);
  const { rows } = await db.query(
    `INSERT INTO sessions (user_id, refresh_token_hash, device, ip_address, user_agent, last_seen_at, expires_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [user.id, hashToken(refresh), (userAgent ?? '').slice(0, 120) || null, ip,
      (userAgent ?? '').slice(0, 255) || null, now, expires],
  );
  return { session: rows[0], refresh };
}

async function issue(db, user, ip, userAgent) {
  const { session, refresh } = await createSession(db, user, ip, userAgent);
  const { token, expiresIn } = createAccessToken(user.id, user.role, session.id);
  return {
    access_token: token,
    refresh_token: refresh,
    token_type: 'bearer',
    expires_in: expiresIn,
    user: userDict(user),
  };
}

export async function login({ identifier, password, scope, ip, userAgent }) {
  const now = new Date();

  // 1. identifier format
  let kind;
  let ident;
  try {
    [kind, ident] = parseIdentifier(identifier);
  } catch (e) {
    if (e instanceof ValueError) throw apiError(422, 'invalid_identifier', e.message);
    throw e;
  }

  // 2. throttle by IP
  if (ip) {
    const windowStart = new Date(now.getTime() - config.ipLoginWindowMinutes * 60_000);
    const { rows } = await query(
      `SELECT count(*)::int AS n FROM login_attempts WHERE ip_address = $1 AND success = false AND created_at > $2`,
      [ip, windowStart],
    );
    if (rows[0].n >= config.ipLoginLimit) {
      const wait = config.ipLoginWindowMinutes * 60;
      throw apiError(429, 'too_many_attempts', 'Too many attempts. Please try again later.', {
        headers: { 'Retry-After': String(wait) },
        retry_after_seconds: wait,
      });
    }
  }

  return withTx(async (db) => {
    const user = await findUser(db, kind, ident);

    // 3. locked account
    if (user?.locked_until && user.locked_until > now) {
      await recordAttempt(db, ident, { userId: user.id, ip, success: false, reason: 'locked' });
      const wait = Math.ceil((user.locked_until - now) / 1000);
      throw new CommitThenThrow(apiError(423, 'account_locked', LOCKED_MESSAGE, {
        headers: { 'Retry-After': String(wait) }, retry_after_seconds: wait,
      }));
    }

    // 4. password (runs even for unknown users, so response time does not reveal them)
    const passwordOk = await verifyPassword(user?.password_hash ?? null, password);
    if (!passwordOk) {
      await recordAttempt(db, ident, {
        userId: user?.id ?? null, ip, success: false, reason: user ? 'bad_password' : 'unknown_user',
      });
      if (user) {
        const { rows } = await db.query(
          'UPDATE users SET failed_login_count = failed_login_count + 1 WHERE id = $1 RETURNING failed_login_count',
          [user.id],
        );
        if (rows[0].failed_login_count >= config.maxFailedLogins) {
          const lockedUntil = new Date(now.getTime() + config.lockMinutes * 60_000);
          await db.query('UPDATE users SET locked_until = $2, failed_login_count = 0 WHERE id = $1', [user.id, lockedUntil]);
          await audit(db, 'auth.account_locked', {
            actorId: user.id, actorRole: user.role, entityType: 'user', entityId: user.id, ip,
            details: { identifier: maskIdentifier(kind, ident) },
          });
          const wait = config.lockMinutes * 60;
          throw new CommitThenThrow(apiError(423, 'account_locked', LOCKED_MESSAGE, {
            headers: { 'Retry-After': String(wait) }, retry_after_seconds: wait,
          }));
        }
      }
      throw new CommitThenThrow(apiError(401, ...INVALID));
    }

    // 5. right portal?
    if (!scopeAllows(user.role, scope)) {
      await recordAttempt(db, ident, { userId: user.id, ip, success: false, reason: 'wrong_portal' });
      throw new CommitThenThrow(apiError(401, ...INVALID));
    }

    // 6. account status (only revealed after the password was correct)
    if (user.status !== 'active') {
      await recordAttempt(db, ident, { userId: user.id, ip, success: false, reason: `account_${user.status}` });
      throw new CommitThenThrow(apiError(403, 'account_unavailable', `Your account is ${user.status}. Please contact your concierge.`));
    }

    // 7. success
    await db.query(
      'UPDATE users SET failed_login_count = 0, locked_until = NULL, last_login_at = $2, updated_at = now() WHERE id = $1',
      [user.id, now],
    );
    if (needsRehash(user.password_hash)) {
      await db.query('UPDATE users SET password_hash = $2 WHERE id = $1', [user.id, await hashPassword(password)]);
    }
    await recordAttempt(db, ident, { userId: user.id, ip, success: true });
    await audit(db, 'auth.login', {
      actorId: user.id, actorRole: user.role, entityType: 'user', entityId: user.id, ip, details: { scope },
    });
    return issue(db, user, ip, userAgent);
  });
}

export async function refresh({ refreshToken, ip, userAgent }) {
  const now = new Date();
  return withTx(async (db) => {
    const { rows } = await db.query(
      'SELECT * FROM sessions WHERE refresh_token_hash = $1 FOR UPDATE',
      [hashToken(refreshToken)],
    );
    const session = rows[0];
    if (!session) throw apiError(401, 'invalid_refresh_token', 'Please sign in again');

    // 8. an already-used token came back: someone copied it. Kill every session of this user.
    if (session.revoked_at !== null) {
      await db.query('UPDATE sessions SET revoked_at = $2 WHERE user_id = $1 AND revoked_at IS NULL', [session.user_id, now]);
      await audit(db, 'auth.refresh_reuse_detected', { actorId: session.user_id, entityType: 'session', entityId: session.id, ip });
      throw new CommitThenThrow(apiError(401, 'session_revoked', 'This session is no longer valid. Please sign in again'));
    }
    if (session.expires_at <= now) throw apiError(401, 'session_expired', 'Your session expired. Please sign in again');

    const user = await findUserById(db, session.user_id);
    if (!user || user.status !== 'active') {
      await db.query('UPDATE sessions SET revoked_at = $2 WHERE id = $1', [session.id, now]);
      throw new CommitThenThrow(apiError(401, 'session_revoked', 'This session is no longer valid. Please sign in again'));
    }

    await db.query('UPDATE sessions SET revoked_at = $2 WHERE id = $1', [session.id, now]); // rotate: old token dies
    return issue(db, user, ip, userAgent);
  });
}

export async function findUserById(db, id) {
  const { rows } = await db.query(
    'SELECT u.*, r.name AS role FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = $1',
    [id],
  );
  return rows[0] ?? null;
}

export async function logout(session) {
  await withTx(async (db) => {
    await db.query('UPDATE sessions SET revoked_at = now() WHERE id = $1', [session.id]);
    await audit(db, 'auth.logout', { actorId: session.user_id, entityType: 'session', entityId: session.id });
  });
}

export async function logoutAll(userId) {
  return withTx(async (db) => {
    const result = await db.query('UPDATE sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL', [userId]);
    await audit(db, 'auth.logout_all', { actorId: userId, entityType: 'user', entityId: userId });
    return result.rowCount;
  });
}
