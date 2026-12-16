# Aura Luxe — Backend API (Day 01–02: Authentication & PostgreSQL)

Modular **Node.js + TypeScript** backend built with **Express**, **Prisma ORM (PostgreSQL)**, **Zod**, and **Vitest** using a **layer-based `src/` architecture**.

---

## Run

```bash
npm ci
cp .env.example .env            # configure DATABASE_URL, TEST_DATABASE_URL, JWT_SECRET_KEY
npx prisma generate
npx prisma migrate deploy       # applies 0001..0003 PostgreSQL migrations
npm run prisma:seed             # seeds roles, kyc_tiers, membership_tiers, client@auraluxe.com
npm run dev                     # http://127.0.0.1:8000 (Swagger UI at /docs)
npm run build                   # TypeScript type-check + dist/ build
npm test                        # runs Vitest + Supertest suite against PostgreSQL
```

> **Windows PowerShell:** Use `Copy-Item .env.example .env` instead of `cp .env.example .env`.

---

## Structure

```text
src/
  app.ts                        Express app (Helmet, CORS, 1mb JSON limit, /docs, /api/v1)
  server.ts                     Entrypoint (DB connect, seed, listen, SIGTERM/SIGINT)
  config/
    env.config.ts               Zod-validated .env config
    database.config.ts          PrismaClient singleton + seedDatabase()
    cors.config.ts              CORS options
    logger.config.ts            Pino structured logger
    swagger.config.ts           OpenAPI 3.0.3 specification for /docs
  controllers/
    auth.controller.ts          register, login, ssoLogin, refresh, logout, forgot/reset, otp
    user.controller.ts          getMe
  services/
    auth.service.ts             Business rules (lockout, IP throttle, JWT rotation, reset, OTP)
  repositories/
    auth.repository.ts          Prisma queries (users, sessions, resets, otp, login_attempts, audit_logs)
  routes/
    index.ts                    Mounts /api/v1/auth and /api/v1/health
    auth.routes.ts              /api/v1/auth/* routes
  middlewares/
    auth.middleware.ts          requireAuth, requireAdmin
    validation.middleware.ts    Zod body validation (returns 422)
    error.middleware.ts         AppError hierarchy (401, 403, 409, 423, 429) & errorHandler
  validators/
    auth.validator.ts           Zod request/response schemas
  utils/
    jwt.utils.ts                JWT sign/verify & Google/Apple SSO id_token verification
    password.utils.ts           bcryptjs, SHA-256 opaque tokens, 6-digit OTP & email masking
  enums/
    user-role.enum.ts           UserRole & OtpPurpose types
  types/
    express.d.ts                Global Express.Request.currentUser augmentation
prisma/
  schema.prisma                 9 PostgreSQL tables
  migrations/                   0001_init_user_accounts, 0002_..., 0003_...
  seed.ts                       CLI seed runner
tests/
  setup.ts                      PostgreSQL test DB migration, truncate & seed
  integration/
    health.test.ts              GET /api/v1/health
    auth.test.ts                Auth integration suite
```

---

## Endpoints

Base URL: `http://127.0.0.1:8000/api/v1`

| Method | Endpoint | Auth | Request Body / Headers | Responses |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | — | `200` `{"status": "ok"}` |
| `POST` | `/auth/register` | Public | `full_name`, `email`, `password` (min 8) | `201` `TokenResponse`, `409`, `422` |
| `POST` | `/auth/login` | Public | `email`, `password` | `200` `TokenResponse`, `401`, `423`, `429` |
| `POST` | `/auth/sso` | Public | `provider` (`"google"` \| `"apple"`), `id_token` | `200` `TokenResponse`, `401`, `422` |
| `POST` | `/auth/refresh` | Public | `refresh_token` | `200` `TokenResponse`, `401` |
| `POST` | `/auth/logout` | Bearer JWT | `refresh_token` | `200`, `401` |
| `POST` | `/auth/logout-all` | Bearer JWT | — | `200`, `401` |
| `POST` | `/auth/forgot` | Public | `email` | `200`, `422` |
| `POST` | `/auth/reset/validate` | Public | `token` | `200`, `400` |
| `POST` | `/auth/reset` | Public | `token`, `new_password`, `confirm_password` | `200`, `400`, `422` |
| `POST` | `/auth/otp/send` | Public | `email`, `purpose` | `200`, `422` |
| `POST` | `/auth/otp/verify` | Public | `email`, `purpose`, `code` (6 digits) | `200`, `401`, `422` |
| `GET` | `/auth/me` | Bearer JWT | `Authorization: Bearer <access_token>` | `200` `UserSummary`, `401` |

---

## Verification (For QA & Reviewers)

1. **Interactive API Docs:** Open `http://127.0.0.1:8000/docs` after starting `npm run dev`.
2. **Seeded Demo Account:** `client@auraluxe.com` / `StrongPassword123` (`role: "admin"`).
3. **Automated Tests:** Run `npm test` (requires PostgreSQL `TEST_DATABASE_URL`).
