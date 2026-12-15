import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll } from "vitest";

const testDbPath = path.resolve(process.cwd(), "prisma", "test.db");

process.env.ENVIRONMENT = "test";
process.env.DATABASE_URL = `file:${testDbPath}`;

beforeAll(async () => {
  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }
  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: `file:${testDbPath}` },
  });
  const { seedDatabase } = await import("../src/db/seed");
  const { prisma } = await import("../src/db/client");
  await seedDatabase(prisma);
});

afterAll(async () => {
  const { prisma } = await import("../src/db/client");
  await prisma.$disconnect();
  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }
});
