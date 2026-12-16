import { describe, expect, it } from 'vitest';
import { config } from '../src/config.js';
import { pool } from '../src/db.js';
import { PASSWORD, api, authHeader, login, makeUser } from './helpers.js';

describe('login', () => {
  it('logs in with email (any letter case), returns tokens, and /me works', async () => {
    const u = await makeUser();
    const r = await login(u.email.toUpperCase(), PASSWORD);
    expect(r.status).toBe(200);
    expect(r.body.token_type).toBe('bearer');
    expect(r.body.expires_in).toBe(config.accessTokenMinutes * 60);
    expect(r.body.user.email).toBe(u.email);
    expect(r.body.user.role).toBe('member');
    const me = await api().get('/api/auth/me').set(authHeader(r.body.access_token));
    expect(me.status).toBe(200);
    expect(me.body.id).toBe(u.id);
  });

  it('logs in with the mobile number in different formats', async () => {
    const u = await makeUser();
    const ten = u.phone.slice(3);
    for (const form of [u.phone, ten, `+91 ${ten.slice(0, 5)} ${ten.slice(5)}`, `0${ten}`]) {
      expect((await login(form, PASSWORD)).status, form).toBe(200);
    }
  });

  it('gives the same answer for a wrong password and an unknown user', async () => {
    const u = await makeUser();
    const wrong = await login(u.email, 'Wrong@Pass1');
    const unknown = await login('nobody_here@example.com', 'Wrong@Pass1');
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
    expect(wrong.body.error.code).toBe('invalid_credentials');
  });

  it('rejects malformed identifiers', async () => {
    for (const bad of ['12345', 'not-an-email@', '5123456789', '   ']) {
      expect((await login(bad, 'x')).status, bad).toBe(422);
    }
  });

  it('uses the standard error format for missing fields', async () => {
    const r = await api().post('/api/auth/login').send({ identifier: 'a@b.com' });
    expect(r.status).toBe(422);
    expect(r.body.error.code).toBe('validation_error');
    expect(r.body.error.fields[0].field).toBe('password');
  });

  it('rejects a body that is not valid JSON with a 422', async () => {
    const r = await api().post('/api/auth/login').set('Content-Type', 'application/json').send('{bad json');
    expect(r.status).toBe(422);
    expect(r.body.error.code).toBe('validation_error');
  });

  it('locks the account after 5 wrong passwords', async () => {
    const u = await makeUser();
    for (let i = 0; i < 4; i += 1) expect((await login(u.email, 'Wrong@Pass1')).status).toBe(401);
    const fifth = await login(u.email, 'Wrong@Pass1');
    expect(fifth.status).toBe(423);
    expect(fifth.body.error.code).toBe('account_locked');
    expect(fifth.headers['retry-after']).toBeDefined();
    // even the CORRECT password is refused while locked
    expect((await login(u.email, PASSWORD)).status).toBe(423);
    // the lock expires -> login works again
    await pool.query("UPDATE users SET locked_until = now() - interval '1 minute' WHERE id = $1", [u.id]);
    expect((await login(u.email, PASSWORD)).status).toBe(200);
  });

  it('resets the failure counter after a successful login', async () => {
    const u = await makeUser();
    for (let i = 0; i < 3; i += 1) await login(u.email, 'Wrong@Pass1');
    expect((await login(u.email, PASSWORD)).status).toBe(200);
    for (let i = 0; i < 4; i += 1) expect((await login(u.email, 'Wrong@Pass1')).status).toBe(401); // would lock otherwise
  });

  it('blocks a frozen account only after a correct password', async () => {
    const u = await makeUser({ status: 'frozen' });
    expect((await login(u.email, PASSWORD)).status).toBe(403);
    expect((await login(u.email, 'Wrong@Pass1')).status).toBe(401); // no hint about the status
  });

  it('keeps member and staff portals separate', async () => {
    const member = await makeUser({ role: 'member' });
    const admin = await makeUser({ role: 'admin' });
    expect((await login(member.email, PASSWORD, '/api/auth/admin/login')).status).toBe(401);
    expect((await login(admin.email, PASSWORD, '/api/auth/login')).status).toBe(401);
    expect((await login(admin.email, PASSWORD, '/api/auth/admin/login')).status).toBe(200);
  });

  it('does not allow password login for an SSO-only account', async () => {
    const u = await makeUser({ password: null });
    expect((await login(u.email, 'anything')).status).toBe(401);
  });

  it('throttles by IP', async () => {
    config.ipLoginLimit = 3;
    for (let i = 0; i < 3; i += 1) expect((await login('ghost@example.com', 'Wrong@Pass1')).status).toBe(401);
    const r = await login('ghost@example.com', 'Wrong@Pass1');
    expect(r.status).toBe(429);
    expect(r.body.error.code).toBe('too_many_attempts');
  });

  it('needs a valid token for protected endpoints', async () => {
    expect((await api().get('/api/auth/me')).status).toBe(401);
    expect((await api().get('/api/auth/me').set(authHeader('garbage'))).status).toBe(401);
  });

  it('logout kills the session immediately', async () => {
    const u = await makeUser();
    const tokens = (await login(u.email, PASSWORD)).body;
    const h = authHeader(tokens.access_token);
    expect((await api().post('/api/auth/logout').set(h)).status).toBe(200);
    expect((await api().get('/api/auth/me').set(h)).status).toBe(401);
  });

  it('rotates refresh tokens, and re-using an old one revokes everything', async () => {
    const u = await makeUser();
    const first = (await login(u.email, PASSWORD)).body;
    const secondRes = await api().post('/api/auth/refresh').send({ refresh_token: first.refresh_token });
    expect(secondRes.status).toBe(200);
    const second = secondRes.body;
    expect(second.refresh_token).not.toBe(first.refresh_token);
    expect((await api().get('/api/auth/me').set(authHeader(second.access_token))).status).toBe(200);

    // the OLD refresh token is presented again -> theft suspected
    const reuse = await api().post('/api/auth/refresh').send({ refresh_token: first.refresh_token });
    expect(reuse.status).toBe(401);
    expect(reuse.body.error.code).toBe('session_revoked');
    // ...so the newest session is dead too
    expect((await api().get('/api/auth/me').set(authHeader(second.access_token))).status).toBe(401);
    expect((await api().post('/api/auth/refresh').send({ refresh_token: second.refresh_token })).status).toBe(401);
  });

  it('an access token is not accepted as a refresh token', async () => {
    const u = await makeUser();
    const tokens = (await login(u.email, PASSWORD)).body;
    const r = await api().post('/api/auth/refresh').send({ refresh_token: tokens.access_token });
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe('invalid_refresh_token');
  });

  it('logout-all signs out every device', async () => {
    const u = await makeUser();
    const a = (await login(u.email, PASSWORD)).body;
    const b = (await login(u.email, PASSWORD)).body;
    expect((await api().post('/api/auth/logout-all').set(authHeader(a.access_token))).status).toBe(200);
    expect((await api().get('/api/auth/me').set(authHeader(b.access_token))).status).toBe(401);
  });

  it('health check works and unknown routes give the standard 404', async () => {
    expect((await api().get('/health')).body).toEqual({ status: 'ok' });
    const r = await api().get('/nope');
    expect(r.status).toBe(404);
    expect(r.body.error.code).toBe('not_found');
  });

  it('serves the /docs page and the API description', async () => {
    expect((await api().get('/docs/')).status).toBe(200);
    const spec = (await api().get('/openapi.json')).body;
    expect(Object.keys(spec.paths)).toContain('/api/auth/password/reset');
  });
});
