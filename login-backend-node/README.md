# Login + Forgot Password module (Node.js + Express + PostgreSQL)

Backend for the **Login** screen of Aura Luxe / Aureus Reserve.
Covers: member login, staff (admin) login, refresh tokens, logout, "who am I", and forgot password **by emailed link** (no OTP).

This is the Node.js version of the module. It has the **same API, same JSON, same error codes, same rules and same
PostgreSQL tables** as the earlier Python version, so the front end and the database do not change.

## 1. Setup in VS Code (Windows)

1. Install **Node.js 20 LTS or newer** (nodejs.org, the LTS button) and **PostgreSQL** (postgresql.org; remember the password you give the `postgres` user; pgAdmin is included).
2. Create the database. In pgAdmin right-click **Databases -> Create -> Database**, name it `aura_luxe`. (An `aura_luxe` database from the Python version can be reused as it is.)
3. Open this folder in VS Code (the folder that directly contains `package.json`), then in the terminal (press Ctrl and the backtick key):
   ```bash
   node --version
   npm install
   copy .env.example .env
   ```
   `node --version` must show v20 or higher.
4. Edit `.env`:
   * `DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/aura_luxe` (if the password has special characters, write `@` as `%40` and `#` as `%23`).
   * `JWT_SECRET=` a long random text. Make one with:
     ```bash
     node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
     ```
     Copy the printed line, with no quotes or spaces, after `JWT_SECRET=`.
5. Create the tables and two demo users:
   ```bash
   npm run init-db
   npm run create-test-user
   ```
6. Run the server:
   ```bash
   npm run dev
   ```
   You should see `Server running on http://127.0.0.1:8000`. (`npm run dev` restarts automatically when you save a file; use `npm start` for a plain run.)
7. Open http://127.0.0.1:8000/docs . Every endpoint can be tried from that page.
8. Run the tests (they use your real database and clean up after themselves):
   ```bash
   npm test
   ```

Demo accounts (password `Sovereign@2025`): member `vikramaditya@example.com` / `9820188921`, admin `alexander.vance@example.com`.

## 2. Conditions (business rules)

### Login
| # | Condition | Result |
|---|---|---|
| 1 | Identifier must be an email or a 10-digit Indian mobile (`+91`, `91`, `0` prefix and spaces are accepted and normalised to `+91XXXXXXXXXX`; emails are case-insensitive) | otherwise `422 invalid_identifier` |
| 2 | 20 failed logins from one IP in 15 minutes | `429 too_many_attempts` |
| 3 | 5 wrong passwords in a row locks the account for 30 minutes | `423 account_locked` (also for the correct password while locked) |
| 4 | Wrong password and unknown user give the same answer and take the same time | `401 invalid_credentials` |
| 5 | Member accounts can only use `/login`; staff only `/admin/login` | wrong portal gives the same `401` |
| 6 | Correct password but account is frozen / restricted / closed | `403 account_unavailable` |
| 7 | Account created by Google/Apple only (no password) cannot use password login | `401` |
| 8 | Success resets the failure counter, saves the session, returns tokens | `200` |
| 9 | Access token lives 15 minutes; refresh token 30 days and **rotates** on every use | |
| 10 | An old refresh token used again means theft: **all** sessions of that user are revoked | `401 session_revoked` |
| 11 | Logout kills the session immediately (the access token stops working at once) | |

### Forgot password (email link)
Flow: user enters their email -> receives a link -> opens it -> enters **new password + confirm password**.

| # | Condition | Result |
|---|---|---|
| 1 | Only an email address is accepted (a mobile number is refused) | `422 invalid_email` |
| 2 | The answer is always the same message, whether the account exists or not | `200` |
| 3 | Max 3 reset emails per account per hour and 10 per IP per hour | extra ones ignored silently (account) or `429` (IP) |
| 4 | Only `active` accounts receive an email (frozen / closed get nothing) | same `200` message |
| 5 | The link holds a random 256-bit token. Only its hash is stored. It works **once** and expires after **30 minutes** | `400 invalid_reset_link` |
| 6 | Asking again cancels all older links | |
| 7 | When the reset page opens it can check the link first, so an expired link is shown before the user types | `POST /reset/validate` |
| 8 | New password: 8 to 128 characters, upper + lower + number + special, not common, no email name or mobile number inside, different from the current password, and must equal the confirm field | `422 weak_password` / `same_password` / `validation_error` |
| 9 | A rejected password does **not** use up the link; the user can try again | |
| 10 | After a reset: link used up, **all devices signed out**, lock cleared, "password changed" email sent, audit entry written | `200` |

## 3. API

All errors look like `{"error": {"code": "...", "message": "..."}}`.

| Screen element | Endpoint |
|---|---|
| Continue button (member) | `POST /api/auth/login` |
| Staff login (admin app) | `POST /api/auth/admin/login` |
| Keep user signed in | `POST /api/auth/refresh` |
| Logout / logout all | `POST /api/auth/logout`, `POST /api/auth/logout-all` |
| Load the logged-in user | `GET /api/auth/me` (header `Authorization: Bearer <access_token>`) |
| "Forgot password?" page: user types email, taps Send | `POST /api/auth/password/forgot` |
| Reset page opens from the email link (is the link still good?) | `POST /api/auth/password/reset/validate` |
| Reset page: new password + confirm password, tap Save | `POST /api/auth/password/reset` |

```jsonc
// POST /api/auth/login
{ "identifier": "9820188921", "password": "Sovereign@2025" }
// 200
{ "access_token": "...", "refresh_token": "...", "token_type": "bearer", "expires_in": 900,
  "user": { "id": 1, "public_id": "SOV-8821-IN", "full_name": "...", "role": "member", "kyc_tier": 2, ... } }

// POST /api/auth/password/forgot      { "email": "vikramaditya@example.com" }
// 200 { "message": "If an account exists for this email address, we have sent a password reset link to it.",
//       "dev_reset_link": "http://localhost:3000/reset-password?token=..." }  <- only when DEV_RETURN_RESET_LINK=true

// The email contains the link  {FRONTEND_URL}/reset-password?token=XXXX
// The reset page reads ?token=... from the address bar, then:

// POST /api/auth/password/reset/validate   { "token": "XXXX" }
// 200 { "valid": true, "email": "vi***@example.com" }      400 invalid_reset_link -> show "link expired, request a new one"

// POST /api/auth/password/reset
{ "token": "XXXX", "new_password": "Brand#New2026", "confirm_password": "Brand#New2026" }
// 200 { "message": "Password updated. Please sign in with your new password." }
```

Error codes the front end should handle: `invalid_credentials`, `invalid_identifier`, `account_locked` (read `retry_after_seconds`), `account_unavailable`, `too_many_attempts`, `invalid_email`, `invalid_reset_link`, `weak_password` (read `problems`), `same_password`, `validation_error` (read `fields`; a mismatch is reported on `confirm_password`), `not_authenticated`, `token_expired`, `session_revoked`.

### Two pages the front end must have
1. **Forgot password page** (e.g. `/forgot-password`): one email field and a Send button. After the call, always show the message returned by the API.
2. **Reset password page** at `/reset-password` (this exact path, because the email link points to it): read `token` from the address bar, call `/reset/validate`, then show "New password" and "Confirm password" fields. After saving, send the user to the login page.

Set `FRONTEND_URL` in `.env` to the address where these pages run.

### Getting real emails with Gmail (optional)
Without these settings the email is just printed in the terminal, which is fine for development.
1. Google Account -> Security -> turn on **2-Step Verification**.
2. Google Account -> Security -> **App passwords** -> create one (you get 16 characters).
3. In `.env`:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=youraddress@gmail.com
   SMTP_PASSWORD=the16characterapppassword
   SMTP_FROM=youraddress@gmail.com
   ```
4. Restart the server, set a demo user's email to an address you can read, and try Forgot password.

## 4. Where the code is

```
src/services/authService.js       login rules (read the numbered comments)
src/services/passwordService.js   forgot-password (email link) rules
src/security.js                   Argon2 passwords, JWT, token hashing
src/validators.js                 email / mobile parsing, password policy
src/schemas.js                    shape of every request (zod); wrong shape -> 422
src/middleware/auth.js            currentSession, requireRoles("admin")  <- other teammates use this
src/notify.js                     sending emails (HTML + plain text; prints in dev)
src/openapi.js                    the description behind the /docs page
src/routes/                       the endpoints
db/001_auth_tables.sql            PostgreSQL tables
tests/                            41 tests
```

## 5. For your teammates

* **Register** must hash passwords with `import { hashPassword } from './security.js'` so login can verify them (Argon2id; hashes made by the Python version work too).
* **Protect any endpoint:**
  ```js
  import { currentSession, requireRoles } from './middleware/auth.js';
  router.get('/wallet', currentSession, handler);                       // any logged-in user, user is in req.auth.user
  router.get('/admin/users', ...requireRoles('admin', 'super_admin'), handler);
  ```
* The access token holds `sub` (user id), `role`, `sid` (session id). The session is re-checked in the database on every request, so logout and password reset take effect immediately.
* Errors: throw `apiError(status, 'code', 'message')` from `src/errors.js` and the standard error format is produced for you.
* `db/001_auth_tables.sql` uses the same table and column names as the team `schema.sql`, translated to PostgreSQL (BOOLEAN, TIMESTAMPTZ, IDENTITY).

## 6. Before real users touch it

- [ ] Set `DEV_RETURN_RESET_LINK=false` and `APP_ENV=production`.
- [ ] Use a proper email service (SendGrid, Amazon SES, Brevo) through the SMTP settings instead of a personal Gmail.
- [ ] Serve over HTTPS only; restrict `CORS_ORIGINS` to your real front-end address.
- [ ] Behind a proxy or load balancer set `TRUST_PROXY=true`, otherwise all users share one IP for throttling.
- [ ] Add 2FA (hardware key / TOTP) to the staff login. The `two_factor_methods` table is ready.
- [ ] Optional: move tokens to HttpOnly cookies for the web app.

The "Log in with OTP" feature is a separate task, so this module contains no OTP code; the `otp_codes` table is still in the SQL file for whoever builds it.

Known limits: if a browser sends two refresh requests at the same moment with the same token, the second looks like theft and signs the user out; have the front end refresh from one place only.

## 7. Common problems

| Message | Fix |
|---|---|
| `'node' is not recognized` | Install Node.js LTS, then close and reopen VS Code |
| `Cannot find package 'express'` | Run `npm install` in the folder that contains `package.json` |
| `Missing JWT_SECRET` / `Missing DATABASE_URL` | `.env` is missing, misnamed (`.env.txt`) or in the wrong folder. It must sit next to `package.json`. |
| `password authentication failed for user "postgres"` | The password in `DATABASE_URL` is wrong |
| `ECONNREFUSED` | The PostgreSQL service is not running, or the port is not 5432 |
| `database "aura_luxe" does not exist` | Create it in pgAdmin (setup step 2) |
| `relation "users" does not exist` | Run `npm run init-db` |
| `EADDRINUSE` (port 8000 already in use) | Stop the old server (Ctrl+C) or set `PORT=8001` in `.env` |
| `/docs` returns 401 after a while | The access token lasts 15 minutes. Log in again and re-authorize. |
| Login always returns 423 | The account is locked. In pgAdmin run `UPDATE users SET locked_until = NULL, failed_login_count = 0 WHERE email = 'vikramaditya@example.com';` |
