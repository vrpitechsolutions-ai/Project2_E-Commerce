# Auth frontend

## Run
    npm ci
    cp .env.example .env.local   # optional: override the backend URL
    npm run dev                  # http://localhost:3000
    npm run build                # type-check + production build

## Structure
    src/app/                 entry point, router, providers, query client
    src/components/ui/       Button, Input, Field, PasswordInput, FormError
    src/components/layouts/  AuthLayout, HeroPanel
    src/features/auth/       pages, forms, hooks/useAuth, services, store, schemas
    src/services/api/        axios instance, endpoints, error handling, interceptors
    src/utils/ src/types/ src/config/ src/styles/
    src/features/{dashboard,users,settings}, src/hooks, src/store and tests/ are empty placeholders.

| Endpoint | Body |
|---|---|
| /auth/login | identifier fields + password |
| /auth/register | name + identifier fields + password |
| /auth/password/forgot | identifier fields |

## Not done yet
- OTP login, Google and Apple buttons have no behaviour.
- /terms and /privacy pages do not exist (those links redirect to /login).
- No redirect after login(Server Error).
