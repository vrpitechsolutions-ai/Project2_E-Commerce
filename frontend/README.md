# Aureus Luxe — Frontend (Day 01: Login Page)

Day 01 frontend deliverable built with **Vite**, **React 19**, **TypeScript**, **React Router**, **TanStack Query**, **Axios**, **Zustand**, **Zod**, and **Tailwind CSS v4**.

## Day 01 Scope (Login Only)

- **Login Screen (`/login`)** — Email/Password login, 6-digit OTP request & verify, Password Reset request & confirm, and Google/Apple SSO.
- **JWT Session & Refresh** — Axios request/response interceptors (`src/services/api/interceptors.ts`) attach Bearer tokens and rotate expired access tokens via `POST /api/v1/auth/refresh`.

## Commands

```bash
npm install
npm run dev        # http://localhost:3000 (proxies /api -> http://localhost:8000)
npm run typecheck
npm run lint
npm run test
npm run build
```
