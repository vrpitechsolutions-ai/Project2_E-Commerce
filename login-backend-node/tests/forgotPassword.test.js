// Forgot password by email link: enter email -> get link -> open it -> new password + confirm.
import { describe, expect, it } from 'vitest';
import { config } from '../src/config.js';
import { pool } from '../src/db.js';
import { notify } from '../src/notify.js';
import { PASSWORD, api, authHeader, login, makeUser } from './helpers.js';

const FORGOT = '/api/auth/password/forgot';
const VALIDATE = '/api/auth/password/reset/validate';
const RESET = '/api/auth/password/reset';
const NEW_PASSWORD = 'Brand#New2026';

async function askLink(email) {
  const r = await api().post(FORGOT).send({ email });
  expect(r.status).toBe(200);
  return r.body;
}
const getToken = async (email) => new URL((await askLink(email)).dev_reset_link).searchParams.get('token');
const reset = (token, pw = NEW_PASSWORD, confirm = pw) =>
  api().post(RESET).send({ token, new_password: pw, confirm_password: confirm });

describe('forgot password (email link)', () => {
  it('gives the same answer for known and unknown emails', async () => {
    const u = await makeUser();
    const known = await askLink(u.email);
    const unknown = await askLink('nobody_here@example.com');
    expect(known.message).toBe(unknown.message);
    expect(known.dev_reset_link).toBeTruthy();
    expect(unknown.dev_reset_link).toBeNull();
  });

  it('points the link at the front-end reset page', async () => {
    const u = await makeUser();
    const { dev_reset_link: link } = await askLink(u.email);
    expect(link.startsWith(`${config.frontendUrl.replace(/\/+$/, '')}/reset-password?token=`)).toBe(true);
  });

  it('hides the link when the dev flag is off', async () => {
    config.devReturnResetLink = false;
    const u = await makeUser();
    expect((await askLink(u.email)).dev_reset_link).toBeNull();
  });

  it('sends the email only for real, active accounts', async () => {
    const sent = [];
    notify.sendResetLink = async (to, link) => { sent.push([to, link]); };
    const u = await makeUser();
    const frozen = await makeUser({ status: 'frozen' });
    await askLink(u.email);
    await askLink('nobody_here@example.com');
    await askLink(frozen.email);
    expect(sent).toHaveLength(1);
    expect(sent[0][0]).toBe(u.email);
    expect(sent[0][1]).toContain('/reset-password?token=');
  });

  it('treats the email as case-insensitive', async () => {
    const u = await makeUser();
    expect((await askLink(u.email.toUpperCase())).dev_reset_link).toBeTruthy();
  });

  it('does not accept a mobile number', async () => {
    const u = await makeUser();
    const r = await api().post(FORGOT).send({ email: u.phone });
    expect(r.status).toBe(422);
    expect(r.body.error.code).toBe('invalid_email');
    expect((await api().post(FORGOT).send({ email: 'not-an-email' })).status).toBe(422);
  });

  it('completes the full flow', async () => {
    const u = await makeUser();
    const oldTokens = (await login(u.email, PASSWORD)).body; // a device that is signed in
    const token = await getToken(u.email);

    const check = await api().post(VALIDATE).send({ token }); // the reset page opens
    expect(check.status).toBe(200);
    expect(check.body.valid).toBe(true);
    expect(check.body.email).toContain('@example.com');
    expect(check.body.email).not.toBe(u.email); // masked

    expect((await reset(token)).status).toBe(200);
    expect((await login(u.email, NEW_PASSWORD)).status).toBe(200); // new password works
    expect((await login(u.email, PASSWORD)).status).toBe(401); // old one does not
    expect((await api().get('/api/auth/me').set(authHeader(oldTokens.access_token))).status).toBe(401);
  });

  it('clears a locked account', async () => {
    const u = await makeUser();
    for (let i = 0; i < 5; i += 1) await login(u.email, 'Wrong@Pass1');
    expect((await login(u.email, PASSWORD)).status).toBe(423);
    expect((await reset(await getToken(u.email))).status).toBe(200);
    expect((await login(u.email, NEW_PASSWORD)).status).toBe(200);
  });

  it('sends the "password changed" notice', async () => {
    const notices = [];
    notify.sendPasswordChanged = async (to) => { notices.push(to); };
    const u = await makeUser();
    await reset(await getToken(u.email));
    expect(notices).toEqual([u.email]);
  });

  it('cancels the old link when a new one is requested', async () => {
    const u = await makeUser();
    const first = await getToken(u.email);
    const second = await getToken(u.email);
    expect((await api().post(VALIDATE).send({ token: first })).status).toBe(400);
    expect((await api().post(VALIDATE).send({ token: second })).status).toBe(200);
  });

  it('works only once', async () => {
    const u = await makeUser();
    const token = await getToken(u.email);
    expect((await reset(token)).status).toBe(200);
    const again = await reset(token, 'Another#Pass9');
    expect(again.status).toBe(400);
    expect(again.body.error.code).toBe('invalid_reset_link');
    expect((await api().post(VALIDATE).send({ token })).status).toBe(400);
  });

  it('refuses an expired link', async () => {
    const u = await makeUser();
    const token = await getToken(u.email);
    await pool.query("UPDATE password_resets SET expires_at = now() - interval '1 second' WHERE user_id = $1", [u.id]);
    expect((await api().post(VALIDATE).send({ token })).status).toBe(400);
    expect((await reset(token)).status).toBe(400);
  });

  it('refuses a made-up token', async () => {
    const fake = 'x'.repeat(43);
    expect((await api().post(VALIDATE).send({ token: fake })).status).toBe(400);
    expect((await reset(fake)).status).toBe(400);
  });

  it('refuses the reset if the account was frozen after the link was sent', async () => {
    const u = await makeUser();
    const token = await getToken(u.email);
    await pool.query("UPDATE users SET status = 'frozen' WHERE id = $1", [u.id]);
    expect((await reset(token)).status).toBe(400);
  });

  it('allows only three links per hour per account', async () => {
    const u = await makeUser();
    const answers = [];
    for (let i = 0; i < 4; i += 1) answers.push(await askLink(u.email));
    expect(answers.every((a) => a.message === answers[0].message)).toBe(true); // same message every time
    expect(answers.slice(0, 3).every((a) => a.dev_reset_link)).toBe(true);
    expect(answers[3].dev_reset_link).toBeNull();
  });

  it('limits requests per IP', async () => {
    config.forgotPerIpPerHour = 2;
    for (let i = 0; i < 2; i += 1) expect((await api().post(FORGOT).send({ email: 'ghost@example.com' })).status).toBe(200);
    expect((await api().post(FORGOT).send({ email: 'ghost@example.com' })).status).toBe(429);
  });

  it('refuses a weak password but keeps the link usable', async () => {
    const u = await makeUser();
    const token = await getToken(u.email);
    const weak = await reset(token, 'password');
    expect(weak.status).toBe(422);
    expect(weak.body.error.code).toBe('weak_password');
    expect(weak.body.error.problems.length).toBeGreaterThanOrEqual(3);
    expect((await reset(token)).status).toBe(200);
  });

  it('does not allow the email name or phone number inside the password', async () => {
    const u = await makeUser();
    const token = await getToken(u.email);
    const name = u.email.split('@')[0];
    for (const bad of [`${name}#A1b2`, `X${u.phone.slice(3)}!a`]) {
      expect((await reset(token, bad)).status, bad).toBe(422);
    }
  });

  it('requires a new password different from the old one', async () => {
    const u = await makeUser();
    const r = await reset(await getToken(u.email), PASSWORD);
    expect(r.status).toBe(422);
    expect(r.body.error.code).toBe('same_password');
  });

  it('requires the confirm password to match', async () => {
    const u = await makeUser();
    const r = await reset(await getToken(u.email), NEW_PASSWORD, `${NEW_PASSWORD}x`);
    expect(r.status).toBe(422);
    expect(r.body.error.code).toBe('validation_error');
    expect(r.body.error.fields[0].field).toBe('confirm_password'); // the form can highlight it
  });

  it('lets an SSO-only account set a password through the link', async () => {
    const u = await makeUser({ password: null });
    expect((await reset(await getToken(u.email))).status).toBe(200);
    expect((await login(u.email, NEW_PASSWORD)).status).toBe(200);
  });

  it('stores secrets hashed, never in plain text', async () => {
    const u = await makeUser();
    const token = await getToken(u.email);
    const stored = (await pool.query('SELECT token_hash FROM password_resets WHERE user_id = $1', [u.id])).rows[0].token_hash;
    expect(stored).not.toBe(token);
    expect(stored).not.toContain(token);
    expect(stored).toHaveLength(64);
    await reset(token);
    const hash = (await pool.query('SELECT password_hash FROM users WHERE id = $1', [u.id])).rows[0].password_hash;
    expect(hash.startsWith('$argon2id$')).toBe(true);
  });
});
