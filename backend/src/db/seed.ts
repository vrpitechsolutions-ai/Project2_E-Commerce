import type { PrismaClient } from "@prisma/client";
import { hashPassword } from "../core/security";
import { logger } from "../core/logging";
import { prisma } from "./client";

export async function seedDatabase(client: PrismaClient = prisma): Promise<void> {
  const email = "client@auraluxe.com";
  const existing = await client.userAccount.findUnique({ where: { email } });
  if (!existing) {
    const passwordHash = await hashPassword("StrongPassword123");
    await client.userAccount.create({
      data: {
        fullName: "Aarav Mehta",
        email,
        passwordHash,
        role: "admin",
      },
    });
    logger.info("Seeded default client@auraluxe.com account.");
  }
}
