// Small helpers to write the audit trail and login attempts.
export async function audit(db, action, { actorId = null, actorRole = null, entityType = null, entityId = null, ip = null, details = null } = {}) {
  await db.query(
    `INSERT INTO audit_logs (actor_id, actor_role, action, entity_type, entity_id, ip_address, details_json)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [actorId, actorRole, action, entityType, entityId, ip, details ? JSON.stringify(details) : null],
  );
}

export async function recordAttempt(db, identifier, { userId = null, ip = null, success, reason = null, method = 'password' }) {
  await db.query(
    `INSERT INTO login_attempts (identifier, user_id, ip_address, method, success, reason)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [identifier, userId, ip, method, success, reason],
  );
}
