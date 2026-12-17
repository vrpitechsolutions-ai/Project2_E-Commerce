# Node.js JWT Authentication + PostgreSQL

A production-oriented starter API using Node.js 20+, Express, JWT access tokens, rotating opaque refresh tokens, bcrypt, and PostgreSQL.

## Important: no local database file

This project does **not** use SQLite or bundle a database data file. It connects to PostgreSQL using `DATABASE_URL`. PostgreSQL itself may run locally as a database server or be hosted by a managed cloud provider. `database/schema.sql` is only the SQL schema to create tables inside PostgreSQL; it is not a database file.

## Requirements

- Node.js 20+
- PostgreSQL server (local or managed cloud)
- VS Code
- Postman (optional)

## Setup

1. Extract the ZIP and open the project folder in VS Code.
2. Create a PostgreSQL database, for example `jwt_auth_db`.
3. Execute `database/schema.sql` against that database using pgAdmin or `psql`.
4. Copy `.env.example` to `.env`.
5. Set `DATABASE_URL` to your PostgreSQL connection string.
6. Generate a strong secret:
   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```
   Put the generated value in `JWT_SECRET`.
7. Install and run:
   ```bash
   npm install
   npm run dev
   ```
8. Check `http://localhost:5000/health`.
9. Import `postman/Node-JWT-PostgreSQL.postman_collection.json` into Postman.

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Rotate refresh token |
| POST | `/api/auth/logout` | Revoke refresh token |
| GET | `/api/auth/profile` | Protected profile |
| GET | `/api/auth/admin` | Admin-only endpoint |
| GET | `/health` | API and database health |

### Register request

```json
{
  "name": "Vijay",
  "email": "vijay@example.com",
  "password": "ChangeThis@123"
}
```

Password minimum is 12 characters and maximum is 72 bytes/characters for bcrypt compatibility.

### Login request

```json
{
  "email": "vijay@example.com",
  "password": "ChangeThis@123"
}
```

The response contains a short-lived access token. The refresh token is set as an HttpOnly cookie. In Postman, retain cookies for the same host to test refresh and logout.

For protected endpoints, send:
`Authorization: Bearer <accessToken>`

## Production deployment checklist

This is a production-oriented starter, not a complete security certification. Before public deployment:

- Use HTTPS everywhere.
- Use a managed PostgreSQL service or securely operated PostgreSQL with backups, monitoring, and restricted network access.
- Configure TLS using the database provider's CA certificate. The production pool config requires certificate verification; configure the correct CA if your provider requires it.
- Store secrets in a secret manager, not source control.
- Set `NODE_ENV=production`, exact frontend origins, and secure cookie settings.
- If frontend and API are cross-site, use `COOKIE_SAME_SITE=none`, HTTPS, and implement CSRF protection. SameSite=None cookies must be Secure.
- Use a shared Redis-backed rate-limit store for multiple API instances.
- Add account lockout/abuse controls, email verification, password reset, audit logging, monitoring, and automated tests.
- Add refresh-token reuse detection and family-wide revocation if you need stronger replay response.
- Configure database migrations and a least-privilege database user.
- Do not expose database errors, secrets, or stack traces to clients.

## Notes

- Passwords are hashed with bcrypt; plaintext passwords are never stored.
- Refresh tokens are random values; only SHA-256 hashes are stored in PostgreSQL.
- Access JWTs are signed with HS256 and validated for issuer, audience, algorithm, and expiry.
- Logout revokes the refresh token. An already issued access JWT remains valid until it expires (15 minutes by default).
- The default role is USER. Assign ADMIN only through a trusted administrative process, never from public registration input.
- For production browser clients, carefully review CSRF protections for cookie-authenticated refresh/logout endpoints.
