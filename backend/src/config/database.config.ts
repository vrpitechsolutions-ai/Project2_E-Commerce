import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../utils/password.utils";
import { logger } from "./logger.config";

export const prisma = new PrismaClient();

export async function seedDatabase(client: PrismaClient = prisma): Promise<void> {
  const roles = [
    { name: "client", description: "Default client account" },
    { name: "member", description: "Customer using the Private Tier dashboard" },
    { name: "support_agent", description: "Concierge / banker handling tickets and chat" },
    { name: "admin", description: "Operations admin" },
    { name: "super_admin", description: "Master admin" },
  ];
  for (const r of roles) {
    await client.role.upsert({ where: { name: r.name }, update: {}, create: r });
  }

  const kycTiers = [
    { tier: 0, name: "Unverified", dailyLimitPaise: 0n, monthlyLimitPaise: 0n, description: "Cannot move money" },
    { tier: 1, name: "Basic", dailyLimitPaise: 10000000n, monthlyLimitPaise: 50000000n, description: "Rs 1,00,000 per day" },
    { tier: 2, name: "Verified Sovereign Patron", dailyLimitPaise: 200000000n, monthlyLimitPaise: 1000000000n, description: "Rs 20,00,000 per day" },
    { tier: 3, name: "Sovereign Infinite", dailyLimitPaise: 1000000000n, monthlyLimitPaise: 30000000000n, description: "Rs 1,00,00,000 per day" },
  ];
  for (const k of kycTiers) {
    await client.kycTier.upsert({ where: { tier: k.tier }, update: {}, create: k });
  }

  const membershipTiers = [
    { code: "standard", name: "Standard", cashbackMultiplier: 1.0 },
    { code: "private", name: "Private Tier", cashbackMultiplier: 1.5 },
    { code: "elite", name: "Elite Sovereign Patron", cashbackMultiplier: 2.0 },
    { code: "imperial", name: "Imperial Sovereign", cashbackMultiplier: 3.0 },
  ];
  for (const m of membershipTiers) {
    await client.membershipTier.upsert({ where: { code: m.code }, update: {}, create: m });
  }

  const email = "client@auraluxe.com";
  const existing = await client.userAccount.findUnique({ where: { email } });
  if (!existing) {
    const adminRole = await client.role.findUnique({ where: { name: "admin" } });
    const passwordHash = await hashPassword("StrongPassword123");
    await client.userAccount.create({
      data: {
        fullName: "Aarav Mehta",
        email,
        passwordHash,
        role: "admin",
        roleId: adminRole?.id,
        kycTierLevel: 0,
        membershipTierCode: "standard",
      },
    });
    logger.info("Seeded default client@auraluxe.com account.");
  }
}
