// Shared checks used by protected endpoints.
import { query } from '../db.js';
import { apiError } from '../errors.js';
import { decodeAccessToken } from '../security.js';

/** Client IP. Behind a proxy set TRUST_PROXY=true in .env so Express reads X-Forwarded-For. */
export const clientIp = (req) => (req.ip ?? '').replace(/^::ffff:/, '') || null;

const bearerHeaders = { 'WWW-Authenticate': 'Bearer' };

/** Valid access token + a session still alive in the database + an active user.
 *  Puts { user, session } on req.auth. */
export async function currentSession(req, res, next) {
  const unauthorized = () => apiError(401, 'not_authenticated', 'Please sign in', { headers: bearerHeaders });
  const [scheme, token] = (req.get('authorization') ?? '').split(' ');
  if (!token || scheme.toLowerCase() !== 'bearer') throw unauthorized();

  let claims;
  try {
    claims = decodeAccessToken(token);
  } catch (e) {
    if (e.name === 'TokenExpiredError') throw apiError(401, 'token_expired', 'Your session expired', { headers: bearerHeaders });
    throw unauthorized();
  }
  if (!Number.isInteger(claims.sid)) throw unauthorized();

  const { rows } = await query(
    `SELECT s.id AS sid, s.user_id, s.revoked_at, s.expires_at,
            u.*, r.name AS role
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       JOIN roles r ON r.id = u.role_id
      WHERE s.id = $1`,
    [claims.sid],
  );
  const row = rows[0];
  if (!row || row.revoked_at !== null || row.expires_at <= new Date()
      || String(row.user_id) !== claims.sub || row.status !== 'active') {
    throw unauthorized();
  }
  req.auth = { user: row, session: { id: row.sid, user_id: row.user_id } };
  next();
}

/** Usage:  router.get('/x', ...requireRoles('admin', 'super_admin'), handler) */
export const requireRoles = (...roles) => [
  currentSession,
  (req, res, next) => {
    if (!roles.includes(req.auth.user.role)) {
      throw apiError(403, 'forbidden', 'You do not have access to this resource');
    }
    next();
  },
];
