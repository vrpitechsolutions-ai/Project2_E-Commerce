# Aura Luxe — Backend API (Day 1: Authentication & Core Setup)

Modular **Node.js + TypeScript** backend built with **Express**, **Prisma ORM**, **Zod**, and **Vitest** using a `router -> service -> repository` architecture.

---

## Run

```bash
npm ci
cp .env.example .env            # configure DATABASE_URL, JWT_SECRET_KEY, and CORS_ORIGINS
npx prisma generate
npx prisma migrate deploy       # applies 0001_init_user_accounts
npm run prisma:seed             # seeds default admin account (client@auraluxe.com)
npm run dev                     # http://127.0.0.1:8000 (Swagger UI at /docs)
npm run build                   # TypeScript type-check + dist/ build
npm test                        # runs Vitest + Supertest integration suite
```

> **Windows PowerShell:** Use `Copy-Item .env.example .env` instead of `cp .env.example .env`.

---

## Structure

```text
prisma/
  schema.prisma                 UserAccount model mapped to user_accounts table
  migrations/                   Versioned SQLite/PostgreSQL schema migrations
  seed.ts                       CLI seed runner for default demo account
src/
  app.ts                        Express app setup, Helmet, CORS, /docs Swagger UI, error handler
  server.ts                     Application entrypoint (DB connect, seed, HTTP listener)
  api/
    router.ts                   Mounts /api prefix
    v1/router.ts                Mounts /v1/auth and /v1/health
  core/
    config.ts                   Zod-validated environment configuration
    exceptions.ts               AppError hierarchy (401, 403, 409, 429) & global error middleware
    logging.ts                  Pino structured stdout logger
    openapi.ts                  OpenAPI 3.0.3 specification served at /openapi.json and /docs
    security.ts                 bcryptjs password hashing & HS256 JWT access/refresh helpers
    validate.ts                 Zod request body validation middleware (returns 422)
  db/
    client.ts                   Singleton PrismaClient instance
    seed.ts                     Idempotent seed logic for client@auraluxe.com
  modules/
    auth/                       auth.schemas.ts, auth.repository.ts, auth.service.ts,
                                auth.middleware.ts (requireAuth, requireAdmin), auth.router.ts,
                                auth.test.ts
tests/
  setup.ts                      Isolated test.db migration + seed lifecycle for Vitest
  health.test.ts                GET /api/v1/health integration test
```

---

## Endpoints

Base URL: `http://127.0.0.1:8000/api/v1`

| Method | Endpoint | Auth | Request Body / Headers | Responses |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | — | `200` `{"status": "ok"}` |
| `POST` | `/auth/register` | Public | `full_name`, `email`, `password` (min 8 chars) | `201` `TokenResponse`, `409` duplicate email, `422` validation error |
| `POST` | `/auth/login` | Public | `email`, `password` | `200` `TokenResponse`, `401` invalid credentials, `422` validation error |
| `POST` | `/auth/sso` | Public | `provider` (`"google"` \| `"apple"`), `id_token` | `200` `TokenResponse`, `401` invalid SSO token, `422` unsupported provider |
| `POST` | `/auth/refresh` | Public | `refresh_token` | `200` `TokenResponse`, `401` invalid/non-refresh token |
| `GET` | `/auth/me` | Bearer JWT | `Authorization: Bearer <access_token>` | `200` `UserSummary`, `401` missing/invalid/non-access token |

---

## Verification (For QA & Reviewers)

1. **Interactive API Docs:** Open `http://127.0.0.1:8000/docs` after starting `npm run dev`.
2. **Seeded Demo Account:**
   - **Email:** `client@auraluxe.com`
   - **Password:** `StrongPassword123`
   - **Role:** `admin`
3. **Automated Tests:** Run `npm test` to verify all health, registration, login, SSO, token refresh, RBAC/access-token guard, and validation cases pass against an isolated test database.
