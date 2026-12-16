// All settings live here. Values come from the .env file (see .env.example).
import 'dotenv/config';

const env = process.env;

function required(name) {
  if (!env[name]) {
    throw new Error(`Missing ${name}. Copy .env.example to .env and fill it in.`);
  }
  return env[name];
}
const num = (name, fallback) => (env[name] ? Number(env[name]) : fallback);
const bool = (name, fallback) => (env[name] ? ['true', '1', 'yes'].includes(env[name].toLowerCase()) : fallback);

export const config = {
  appEnv: env.APP_ENV ?? 'development',
  port: num('PORT', 8000),
  // accepts both  postgresql://...  and the older  postgresql+psycopg://...
  databaseUrl: required('DATABASE_URL').replace('postgresql+psycopg://', 'postgresql://'),
  jwtSecret: required('JWT_SECRET'),

  // ---- login rules ----
  accessTokenMinutes: num('ACCESS_TOKEN_MINUTES', 15),
  refreshTokenDays: num('REFRESH_TOKEN_DAYS', 30),
  maxFailedLogins: num('MAX_FAILED_LOGINS', 5), // lock the account after this many wrong passwords
  lockMinutes: num('LOCK_MINUTES', 30), // how long the lock lasts
  ipLoginLimit: num('IP_LOGIN_LIMIT', 20), // failed logins allowed per IP ...
  ipLoginWindowMinutes: num('IP_LOGIN_WINDOW_MINUTES', 15), // ... inside this window

  // ---- forgot password (email link) rules ----
  resetTokenMinutes: num('RESET_TOKEN_MINUTES', 30), // how long the emailed link works
  forgotPerEmailPerHour: num('FORGOT_PER_EMAIL_PER_HOUR', 3),
  forgotPerIpPerHour: num('FORGOT_PER_IP_PER_HOUR', 10),
  frontendUrl: env.FRONTEND_URL ?? 'http://localhost:3000', // the link in the email points here
  devReturnResetLink: bool('DEV_RETURN_RESET_LINK', false), // DEVELOPMENT ONLY

  corsOrigins: (env.CORS_ORIGINS ?? 'http://localhost:3000,http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  // set TRUST_PROXY=true only when the app runs behind a proxy / load balancer you control
  trustProxy: bool('TRUST_PROXY', false),

  smtp: {
    host: env.SMTP_HOST ?? '',
    port: num('SMTP_PORT', 587),
    user: env.SMTP_USER ?? '',
    password: env.SMTP_PASSWORD ?? '',
    from: env.SMTP_FROM ?? 'no-reply@auraluxe.example',
  },
};
