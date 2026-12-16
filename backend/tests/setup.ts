import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll } from "vitest";

const testDbPath = path.resolve(process.cwd(), "prisma", "test.db");

// Set env vars BEFORE any dynamic import of ../src/db/client so Prisma binds to test.db
process.env.ENVIRONMENT = "test";
process.env.DATABASE_URL = `file:${testDbPath}`;

function safeRemoveTestDb(): void {
  for (const suffix of ["", "-journal", "-wal", "-shm"]) {
    const filePath = `${testDbPath}${suffix}`;
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch {
      // Ignore transient Windows file-lock errors during cleanup
    }
  }
}

beforeAll(async () => {
  safeRemoveTestDb();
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
  safeRemoveTestDb();
});
