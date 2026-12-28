
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../utils/password.utils";
import { logger } from "./logger.config";

export const prisma = new PrismaClient();

export async function seedDatabase(
  client: PrismaClient = prisma
): Promise<void> {
  // ==========================================
  // 1. ROLES
  // ==========================================

  const roles = [
    { name: "client", description: "Default client account" },
    { name: "member", description: "Customer using the Private Tier dashboard" },
    { name: "support_agent", description: "Concierge / banker handling tickets and chat" },
    { name: "admin", description: "Operations admin" },
    { name: "super_admin", description: "Master admin" },
  ];

  for (const r of roles) {
    await client.role.upsert({
      where: { name: r.name },
      update: {},
      create: r,
    });
  }

  // ==========================================
  // 2. KYC TIERS
  // ==========================================

  const kycTiers = [
    {
      tier: 0,
      name: "Unverified",
      dailyLimitPaise: 0n,
      monthlyLimitPaise: 0n,
      description: "Cannot move money",
    },
    {
      tier: 1,
      name: "Basic",
      dailyLimitPaise: 10000000n,
      monthlyLimitPaise: 50000000n,
      description: "Rs 1,00,000 per day",
    },
    {
      tier: 2,
      name: "Verified Sovereign Patron",
      dailyLimitPaise: 200000000n,
      monthlyLimitPaise: 1000000000n,
      description: "Rs 20,00,000 per day",
    },
    {
      tier: 3,
      name: "Sovereign Infinite",
      dailyLimitPaise: 1000000000n,
      monthlyLimitPaise: 30000000000n,
      description: "Rs 1,00,00,000 per day",
    },
  ];

  for (const k of kycTiers) {
    await client.kycTier.upsert({
      where: { tier: k.tier },
      update: {},
      create: k,
    });
  }

  // ==========================================
  // 3. MEMBERSHIP TIERS
  // ==========================================

  const membershipTiers = [
    { code: "standard", name: "Standard", cashbackMultiplier: 1.0 },
    { code: "private", name: "Private Tier", cashbackMultiplier: 1.5 },
    { code: "elite", name: "Elite Sovereign Patron", cashbackMultiplier: 2.0 },
    { code: "imperial", name: "Imperial Sovereign", cashbackMultiplier: 3.0 },
  ];

  for (const m of membershipTiers) {
    await client.membershipTier.upsert({
      where: { code: m.code },
      update: {},
      create: m,
    });
  }

  // ==========================================
  // 4. DEMO USERS
  // ==========================================

  const adminRole = await client.role.findUnique({
    where: { name: "admin" },
  });

  const clientRole = await client.role.findUnique({
    where: { name: "client" },
  });

  const seedUsers = [
    {
      fullName: "Aarav Mehta",
      email: "client@auraluxe.com",
      password: "StrongPassword123",
      role: "admin",
      roleId: adminRole?.id,
      kycTierLevel: 0,
      membershipTierCode: "standard",
    },
    {
      fullName: "Kiran Shivu",
      email: "kiran.shivu@auraluxe.com",
      password: "Password123",
      role: "client",
      roleId: clientRole?.id,
      kycTierLevel: 1,
      membershipTierCode: "private",
    },
    {
      fullName: "Priya Sharma",
      email: "priya.sharma@auraluxe.com",
      password: "Password123",
      role: "client",
      roleId: clientRole?.id,
      kycTierLevel: 2,
      membershipTierCode: "elite",
    },
    {
      fullName: "Rohan Verma",
      email: "rohan.verma@auraluxe.com",
      password: "Password123",
      role: "client",
      roleId: clientRole?.id,
      kycTierLevel: 0,
      membershipTierCode: "standard",
    },
  ];

  for (const u of seedUsers) {
    const existing = await client.userAccount.findUnique({
      where: { email: u.email },
    });

    if (!existing) {
      await client.userAccount.create({
        data: {
          fullName: u.fullName,
          email: u.email,
          passwordHash: await hashPassword(u.password),
          role: u.role,
          roleId: u.roleId,
          kycTierLevel: u.kycTierLevel,
          membershipTierCode: u.membershipTierCode,
        },
      });

      logger.info("Seeded account: %s (%s)", u.email, u.role);
    }
  }

  // ==========================================
  // 5. EXISTING DEMO USER DATA
  // ==========================================

  const demoUser = await client.userAccount.findUnique({
    where: { email: "client@auraluxe.com" },
  });

  if (demoUser) {
    const hasAccount = await client.bankAccount.findFirst({
      where: { userId: demoUser.userId },
    });

    if (!hasAccount) {
      await client.bankAccount.create({
        data: {
          userId: demoUser.userId,
          iban: "IN94AURA000088421001",
          currency: "INR",
          balance: 276800.0,
        },
      });
    }

    const cardCount = await client.issuedCard.count({
      where: { userId: demoUser.userId },
    });

    if (cardCount === 0) {
      await client.issuedCard.createMany({
        data: [
          {
            userId: demoUser.userId,
            maskedPan: "**** 8842",
            cardType: "Sovereign Metal",
            status: "active",
          },
          {
            userId: demoUser.userId,
            maskedPan: "**** 4419",
            cardType: "Virtual Concierge",
            status: "active",
          },
        ],
      });
    }

    const cartCount = await client.cartEntry.count({
      where: { userId: demoUser.userId },
    });

    if (cartCount === 0) {
      await client.cartEntry.createMany({
        data: [
          {
            userId: demoUser.userId,
            productSku: "AURA-WATCH-01",
            productName: "Aura Sovereign Chrono",
            unitPrice: 84500.0,
            quantity: 2,
          },
          {
            userId: demoUser.userId,
            productSku: "AURA-CASE-09",
            productName: "Obsidian Card Sleeve",
            unitPrice: 12900.0,
            quantity: 1,
          },
        ],
      });
    }

    const ledgerCount = await client.activityLedger.count({
      where: { userId: demoUser.userId },
    });

    if (ledgerCount === 0) {
      await client.activityLedger.createMany({
        data: [
          {
            userId: demoUser.userId,
            title: "Private Concierge Deposit",
            subtitle: "Wire Transfer • Sovereign Vault",
            amount: 150000.0,
            amountDisplay: "+₹1,50,000.00",
            isCredit: true,
            accountLabel: "Primary Sovereign Vault",
            category: "Transfers",
            status: "Credited",
            tone: "gold",
          },
          {
            userId: demoUser.userId,
            title: "Aura Atelier Boutique",
            subtitle: "Luxury & Travel",
            amount: 116256.0,
            amountDisplay: "-₹1,16,256.00",
            isCredit: false,
            accountLabel: "Sovereign Metal •••• 8842",
            category: "Merchant",
            status: "Completed",
            tone: "neutral",
          },
          {
            userId: demoUser.userId,
            title: "Sovereign Metal Card Issuance",
            subtitle: "Lifestyle & Boutiques",
            amount: 77504.0,
            amountDisplay: "-₹77,504.00",
            isCredit: false,
            accountLabel: "Primary Sovereign Vault",
            category: "Merchant",
            status: "Completed",
            tone: "gold",
          },
          {
            userId: demoUser.userId,
            title: "Private Equity Yield",
            subtitle: "Private Equity / Yield",
            amount: 33216.0,
            amountDisplay: "+₹33,216.00",
            isCredit: true,
            accountLabel: "Treasury Reserve",
            category: "Investments",
            status: "Processing",
            tone: "neutral",
          },
        ],
      });
    }

    // ==========================================
    // 6. SUPPORT TICKETS
    // ==========================================

    const ticketCount = await client.ticket.count({
      where: { userId: demoUser.id },
    });

    if (ticketCount === 0) {
      const t1 = await client.ticket.create({
        data: {
          ticketRef: "#TKN-8821-VLT",
          userId: demoUser.id,
          subject: "Inbound Cross-Border Escrow Verification delay",
          category: "wire_transfers",
          priority: "high",
          status: "in_progress",
          isEscalated: true,
        },
      });

      await client.ticket.createMany({
        data: [
          {
            ticketRef: "#TKN-8794-CRD",
            userId: demoUser.id,
            subject: "Sovereign Black Metal card emergency re-issue",
            category: "cards",
            priority: "high",
            status: "new",
          },
          {
            ticketRef: "#TKN-8640-FXE",
            userId: demoUser.id,
            subject: "Gold Reserve Tranche allocation confirmation",
            category: "treasury",
            priority: "medium",
            status: "resolved",
          },
        ],
      });

      const att = await client.attachment.create({
        data: {
          uploadedBy: demoUser.id,
          ownerType: "message",
          filename: "remittance_swift_receipt.pdf",
          storagePath: "pending-upload/remittance_swift_receipt.pdf",
          isEncrypted: true,
        },
      });

      await client.ticketMessage.createMany({
        data: [
          {
            ticketId: t1.id,
            senderId: demoUser.id,
            senderType: "patron",
            attachmentId: att.id,
            body: "We are expecting an inbound SWIFT transfer of CHF 1,200,000 from Banque Cantonale de Genève. Please confirm custodian pre-clearance.",
          },
          {
            ticketId: t1.id,
            senderId: demoUser.id,
            senderType: "agent",
            isInternal: false,
            body: "Our Zurich desk has initiated bilateral pre-matching with Banque Cantonale de Genève. SHA-256 verification is underway.",
          },
        ],
      });
    }
  }

  // ==========================================
  // 7. INVOICING: TELECOM OPERATORS
  // ==========================================

  const telecomOperators = [
    {
      name: "Airtel 5G Plus",
      type: "mobile",
      circle: "Mumbai & Western India Circle",
    },
    {
      name: "Jio True 5G",
      type: "mobile",
      circle: "Mumbai & Pan-India Sovereign",
    },
    {
      name: "Vodafone Idea VIP",
      type: "mobile",
      circle: "Mumbai Enterprise Circle",
    },
    {
      name: "Tata Play Binge+",
      type: "dth",
      circle: "4K Ultra HD Private Villa",
    },
    {
      name: "Airtel Xstream DTH",
      type: "dth",
      circle: "Multi-Room Residence Feed",
    },
  ];

  for (const operator of telecomOperators) {
    const existing = await client.telecomOperator.findFirst({
      where: {
        name: operator.name,
        type: operator.type,
      },
    });

    if (!existing) {
      await client.telecomOperator.create({
        data: operator,
      });

      logger.info("Seeded telecom operator: %s", operator.name);
    }
  }

  // ==========================================
  // 8. INVOICING: RECHARGE PLANS
  // ==========================================

  // Illustrative demo plans, not verified provider offers.

  const telecomPlans = [
    {
      mode: "mobile",
      price: 3999,
      validityDays: 365,
      dataDesc: "2.5 GB / Day High Speed",
      voiceDesc: "Unlimited Voice (National)",
      smsDesc: "100 SMS / Day",
      tags: "UNLIMITED 5G,1-YR DISNEY+ & PRIME,VIP PRIORITY ROUTING",
      tab: "popular",
      cashback: 199.95,
    },
    {
      mode: "mobile",
      price: 1499,
      validityDays: 84,
      dataDesc: "3.0 GB / Day 5G Data",
      voiceDesc: "Zero Roaming Surcharge",
      smsDesc: null,
      tags: "TRULY UNLIMITED,APOLLO 24/7",
      tab: "unlimited",
      cashback: 74.95,
    },
    {
      mode: "mobile",
      price: 999,
      validityDays: 30,
      dataDesc: "10 GB Data (US, UK, UAE, EU)",
      voiceDesc: "500 Mins Outgoing + Free Incoming",
      smsDesc: null,
      tags: "100+ COUNTRIES",
      tab: "roaming",
      cashback: 49.95,
    },
    {
      mode: "mobile",
      price: 499,
      validityDays: 0,
      dataDesc: "50 GB Bulk High-Speed Data",
      voiceDesc: null,
      smsDesc: null,
      tags: "NO EXPIRY",
      tab: "data_booster",
      cashback: 24.95,
    },
    {
      mode: "dth",
      price: 6499,
      validityDays: 365,
      dataDesc: "420+ HD & 4K Live Channels; 3 Boxes; 14 OTT Suites",
      voiceDesc: "Dedicated Engineer Dispatch",
      smsDesc: null,
      tags: "4K DOLBY ATMOS,ALL SPORTS & GLOBAL NEWS",
      tab: "popular",
      cashback: 324.95,
    },
    {
      mode: "dth",
      price: 2199,
      validityDays: 90,
      dataDesc: "310+ Regional & International Feeds",
      voiceDesc: "Cloud Recording 250 Hrs",
      smsDesc: null,
      tags: "ULTRA HD,ZERO ADS DVR",
      tab: "unlimited",
      cashback: 109.95,
    },
  ];

  const savedOperators = await client.telecomOperator.findMany();

  for (const plan of telecomPlans) {
    const matchingOperators = savedOperators.filter(
      (operator) =>
        operator.type.trim().toLowerCase() === plan.mode
    );

    for (const operator of matchingOperators) {
      const pricePaise = BigInt(plan.price * 100);

      const existingPlan = await client.rechargePlan.findFirst({
        where: {
          operatorId: operator.id,
          pricePaise,
          validityDays: plan.validityDays,
        },
      });

      if (!existingPlan) {
        await client.rechargePlan.create({
          data: {
            operatorId: operator.id,
            pricePaise,
            validityDays: plan.validityDays,
            dataDesc: plan.dataDesc,
            voiceDesc: plan.voiceDesc,
            smsDesc: plan.smsDesc,
            tags: plan.tags,
            tab: plan.tab,
            cashbackPercent:
              (plan.cashback / plan.price) * 100,
            isActive: true,
          },
        });

        logger.info(
          "Seeded recharge plan: %s - Rs %s",
          operator.name,
          plan.price
        );
      }
    }
  }

  logger.info("Invoicing telecom seed completed.");
}
