# Auth frontend

React 18, TypeScript, Vite, React Router, TanStack Query, Zustand, Zod, Axios, Tailwind CSS.
Node 20.19+ or 22.12+.

## Run
    npm ci
    cp .env.example .env.local   # optional: override the backend URL
    npm run dev                  # http://localhost:3000
    npm run build                # type-check + production build
    npm run lint

## Structure
    src/app/                 entry point, router, providers, query client
    src/components/ui/       Button, Input, Field, PasswordInput, FormError
    src/components/layouts/  AuthLayout, HeroPanel
    src/features/auth/       pages, forms, hooks/useAuth, services, store, schemas
    src/services/api/        axios instance, endpoints, error handling, interceptors
    src/utils/ src/types/ src/config/ src/styles/
    src/features/{dashboard,users,settings}, src/hooks, src/store and tests/ are empty placeholders.

## API contract (proposed, please confirm)
All requests are POST with a JSON body. Base URL: VITE_API_URL (see `.env.*`).

Identifier fields are one of:
- `{ "type": "email", "email": "a@b.com" }`
- `{ "type": "phone", "countryCode": "+91", "phone": "9876543210" }`

| Endpoint | Body |
|---|---|
| /auth/login | identifier fields + password |
| /auth/register | name + identifier fields + password |
| /auth/password/forgot | identifier fields |

- Success: any 2xx. Login may return `{ "user": { "id", "name" } }`.
- Failure: non-2xx with `{ "message": "..." }`.
- The frontend sends `withCredentials: true`, assuming an HttpOnly session cookie.
- CORS must allow `http://localhost:3000` with credentials.
- Forgot password should respond the same whether or not the account exists.

## Not done yet
- OTP login, Google and Apple buttons have no behaviour.
- /terms and /privacy pages do not exist (those links redirect to /login).
- No redirect after login.
- No tests yet.
# FrontendDemo
