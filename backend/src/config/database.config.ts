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

  const adminRole = await client.role.findUnique({ where: { name: "admin" } });
  const clientRole = await client.role.findUnique({ where: { name: "client" } });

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
    const existing = await client.userAccount.findUnique({ where: { email: u.email } });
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

  const demoUser = await client.userAccount.findUnique({ where: { email: "client@auraluxe.com" } });
  if (demoUser) {
    const hasAccount = await client.bankAccount.findFirst({ where: { userId: demoUser.userId } });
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

    const cardCount = await client.issuedCard.count({ where: { userId: demoUser.userId } });
    if (cardCount === 0) {
      await client.issuedCard.createMany({
        data: [
          { userId: demoUser.userId, maskedPan: "**** 8842", cardType: "Sovereign Metal", status: "active" },
          { userId: demoUser.userId, maskedPan: "**** 4419", cardType: "Virtual Concierge", status: "active" },
        ],
      });
    }

    const cartCount = await client.cartEntry.count({ where: { userId: demoUser.userId } });
    if (cartCount === 0) {
      await client.cartEntry.createMany({
        data: [
          { userId: demoUser.userId, productSku: "AURA-WATCH-01", productName: "Aura Sovereign Chrono", unitPrice: 84500.0, quantity: 2 },
          { userId: demoUser.userId, productSku: "AURA-CASE-09", productName: "Obsidian Card Sleeve", unitPrice: 12900.0, quantity: 1 },
        ],
      });
    }

    const ledgerCount = await client.activityLedger.count({ where: { userId: demoUser.userId } });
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

    // Seed team database/schema.sql Support Ledger tables (tickets, ticket_messages, attachments)
    const ticketCount = await client.ticket.count({ where: { userId: demoUser.id } });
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

  const cardProductCount = await client.cardProduct.count();
  if (cardProductCount === 0) {
    await client.cardProduct.createMany({
      data: [
        {
          issuer: "HDFC Bank Sovereign Private",
          name: "Infinia Sovereign Metal",
          tierLabel: "Ultra-Luxe Sovereign",
          network: "Visa Infinite",
          material: "Brushed Titanium",
          annualFeePaise: 1250000n,
          feeWaiverSpendPaise: 100000000n,
          rewardType: "Aviation & Air Miles",
          rewardRate: "10% Sovereign Points",
          forexMarkupPct: 0.0,
          minIncomePaise: 300000000n,
          benefitsJson: ["Unlimited Global Lounges", "Zero Forex Markup", "24/7 Concierge"],
          isActive: true,
        },
        {
          issuer: "American Express Private",
          name: "Centurion Obsidian Reserve",
          tierLabel: "By Invitation Only",
          network: "Amex",
          material: "Anodized Obsidian Metal",
          annualFeePaise: 2500000n,
          feeWaiverSpendPaise: 250000000n,
          rewardType: "Luxury Travel & Hotels",
          rewardRate: "12% Reserve Points",
          forexMarkupPct: 0.0,
          minIncomePaise: 500000000n,
          benefitsJson: ["Private Aviation Access", "Dedicated Liaison", "Hotel Upgrades"],
          isActive: true,
        },
        {
          issuer: "ICICI Wealth",
          name: "Emerald Private Tungsten",
          tierLabel: "Private Tier",
          network: "Mastercard",
          material: "Tungsten Core",
          annualFeePaise: 1000000n,
          feeWaiverSpendPaise: 80000000n,
          rewardType: "Dining & Cashback",
          rewardRate: "6% Wealth Points",
          forexMarkupPct: 1.0,
          minIncomePaise: 200000000n,
          benefitsJson: ["Golf Privileges", "Airport Meet & Greet", "Dining Credits"],
          isActive: true,
        },
      ],
    });
  }
}
