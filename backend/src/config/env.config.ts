import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  APP_NAME: z.string().default("Aura Luxe Modular E-Commerce API"),
  ENVIRONMENT: z.enum(["development", "test", "production"]).default("development"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).optional(),
  PORT: z.coerce.number().int().positive().default(8000),
  DATABASE_URL: z.string().min(1).default("postgresql://postgres@127.0.0.1:15432/aura_luxe?schema=public"),
  REDIS_URL: z.string().default("redis://localhost:6379/0"),
  JWT_SECRET_KEY: z.string().min(8).default("change-me-in-production-64-chars"),
  JWT_ALGORITHM: z.string().default("HS256"),
  ACCESS_TOKEN_EXPIRE_MINUTES: z.coerce.number().int().positive().default(30),
  REFRESH_TOKEN_EXPIRE_DAYS: z.coerce.number().int().positive().default(7),
  GOOGLE_CLIENT_ID: z.string().optional(),
  APPLE_CLIENT_ID: z.string().optional(),
  CORS_ORIGINS: z.string().default("http://localhost:3000,http://127.0.0.1:3000"),
});

const parsed = envSchema.parse(process.env);

export const settings = {
  ...parsed,
  CORS_ORIGIN_LIST: parsed.CORS_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};
