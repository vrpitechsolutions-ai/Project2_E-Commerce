import "dotenv/config";
import { execSync } from "node:child_process";
import { afterAll, beforeAll } from "vitest";

const envDbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;
const testDatabaseUrl =
  envDbUrl && /^postgres(ql)?:\/\//.test(envDbUrl)
    ? envDbUrl
    : "postgresql://postgres@127.0.0.1:15432/aura_luxe_test?schema=public";

// Set env vars BEFORE any dynamic import of ../src/config/database.config so Prisma binds to the test DB
process.env.ENVIRONMENT = "test";
process.env.DATABASE_URL = testDatabaseUrl;

beforeAll(async () => {
  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: testDatabaseUrl },
  });
  const { prisma, seedDatabase } = await import("../src/config/database.config");
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "subscriptions", "order_items", "orders", "coupons", "products", "product_categories", "ticket_messages", "attachments", "tickets", "auth_audit_logs", "login_attempts", "otp_codes", "password_resets", "auth_sessions", "app_bank_accounts", "issued_cards", "cart_entries", "activity_ledger", "user_accounts", "roles", "kyc_tiers", "membership_tiers" RESTART IDENTITY CASCADE;'
    'TRUNCATE TABLE "card_applications", "card_products", "ticket_messages", "attachments", "tickets", "auth_audit_logs", "login_attempts", "otp_codes", "password_resets", "auth_sessions", "app_bank_accounts", "issued_cards", "cart_entries", "activity_ledger", "user_accounts", "roles", "kyc_tiers", "membership_tiers" RESTART IDENTITY CASCADE;'
  );
  await seedDatabase(prisma);
});

afterAll(async () => {
  const { prisma } = await import("../src/config/database.config");
  await prisma.$disconnect();
});
