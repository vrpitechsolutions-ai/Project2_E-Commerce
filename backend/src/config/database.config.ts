
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../utils/password.utils";
import { resolveDomainUserId } from "../utils/user-bridge.utils";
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

    // Seed team database/schema.sql Support Ledger tables (tickets, ticket_messages, attachments)
    const ticketUserId = await resolveDomainUserId(client, "tickets", demoUser);
    const ticketCount = await client.ticket.count({ where: { userId: ticketUserId } });
    if (ticketCount === 0) {
      const t1 = await client.ticket.create({
        data: {
          ticketRef: "#TKN-8821-VLT",
          userId: ticketUserId,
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
            userId: ticketUserId,
            subject: "Sovereign Black Metal card emergency re-issue",
            category: "cards",
            priority: "high",
            status: "new",
          },
          {
            ticketRef: "#TKN-8640-FXE",
            userId: ticketUserId,
            subject: "Gold Reserve Tranche allocation confirmation",
            category: "treasury",
            priority: "medium",
            status: "resolved",
          },
        ],
      });

      const att = await client.attachment.create({
        data: {
          uploadedBy: ticketUserId,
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
            senderId: ticketUserId,
            senderType: "patron",
            attachmentId: att.id,
            body: "We are expecting an inbound SWIFT transfer of CHF 1,200,000 from Banque Cantonale de Genève. Please confirm custodian pre-clearance.",
          },
          {
            ticketId: t1.id,
            senderId: ticketUserId,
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
  // Ensure identity sequences are aligned if rows were previously inserted with explicit IDs
  for (const tbl of [
    "product_categories",
    "products",
    "coupons",
    "orders",
    "order_items",
    "subscriptions",
  ]) {
    await client.$executeRawUnsafe(
      `SELECT setval(pg_get_serial_sequence('public.${tbl}', 'id'), COALESCE((SELECT MAX(id) FROM public."${tbl}"), 0) + 1, false);`
    );
  }

  // Seed OTT & Platform Subscriptions catalog (product_categories, products, coupons)
  const ottCategory = await client.productCategory.upsert({
    where: { code: "ott" },
    update: {},
    create: {
      code: "ott",
      name: "OTT & Platform Subscriptions",
      tagline: "Curated intelligence and entertainment portfolios with corporate multi-seat billing.",
      sortOrder: 1,
    },
  });

  const ottProducts = [
    {
      sku: "OTT-BBG-PRO",
      vendor: "Bloomberg",
      name: "Bloomberg Professional",
      description: "Terminal Intelligence Suite",
      pricePaise: 16500000n,
      billingPeriod: "yearly",
      cashbackPercent: 2.5,
      badge: "INSTITUTIONAL TIER • BEST VALUE",
      isTrending: true,
      featuresJson: {
        item_type: "plan",
        slug: "bloomberg",
        code: "B",
        subtitle: "Terminal Intelligence Suite",
        suite_category: "intelligence",
        featured: true,
        seats: 5,
        seats_label: "5 Concurrent Terminals",
        features: [
          "Live B-PIPE Direct Feed & Real-time Global Indices",
          "Instant Equity & FX execution desk integration",
          "Unlimited Sell-Side Equity Research dossiers",
        ],
        prices_paise: {
          monthly: 1718800,
          quarterly: 4620000,
          yearly: 16500000,
        },
        sovereign_points: 15000,
        sort_order: 1,
      },
    },
    {
      sku: "OTT-FT-ECON",
      vendor: "Financial Times",
      name: "Financial Times & Economist",
      description: "Syndicate C-Suite Access",
      pricePaise: 2499900n,
      billingPeriod: "yearly",
      cashbackPercent: 2.0,
      badge: null,
      isTrending: false,
      featuresJson: {
        item_type: "plan",
        slug: "ft-economist",
        code: "FT",
        subtitle: "Syndicate C-Suite Access",
        suite_category: "intelligence",
        featured: false,
        seats: 10,
        seats_label: "10 Executive Accounts",
        features: [
          "Full Lex Column commentary & Big Read investigations",
          "Global Macro Economic dossiers & weekly print dispatch",
          "Unlimited Cross-Platform corporate library access",
        ],
        prices_paise: {
          monthly: 260000,
          quarterly: 700000,
          yearly: 2499900,
        },
        sovereign_points: 4500,
        sort_order: 2,
      },
    },
    {
      sku: "OTT-APPLE-ONE",
      vendor: "Apple",
      name: "Apple One Premier",
      description: "Enterprise & Family Tier",
      pricePaise: 3650000n,
      billingPeriod: "yearly",
      cashbackPercent: 1.5,
      badge: null,
      isTrending: true,
      featuresJson: {
        item_type: "plan",
        slug: "apple-one",
        code: "A",
        subtitle: "Enterprise & Family Tier",
        suite_category: "media",
        featured: false,
        seats: 6,
        seats_label: "6 C-Suite Seats",
        features: [
          "2TB iCloud Storage per seat with Private Relay",
          "Apple TV+ 4K HDR & Lossless Spatial Music",
          "Apple Arcade & Fitness+ Concierge integration",
        ],
        prices_paise: {
          monthly: 380000,
          quarterly: 1022000,
          yearly: 3650000,
        },
        sovereign_points: 6000,
        sort_order: 3,
      },
    },
    {
      sku: "OTT-NFLX-DSNY",
      vendor: "Netflix & Disney+",
      name: "Netflix & Disney+ Suite",
      description: "Executive Lounge Bundle",
      pricePaise: 1849900n,
      billingPeriod: "yearly",
      cashbackPercent: 1.5,
      badge: null,
      isTrending: false,
      featuresJson: {
        item_type: "plan",
        slug: "netflix-disney",
        code: "N",
        subtitle: "Executive Lounge Bundle",
        suite_category: "media",
        featured: false,
        seats: 4,
        seats_label: "4 Screens / 4K HDR",
        features: [
          "Simultaneous 4K Ultra HD streaming across 4 spaces",
          "Dolby Atmos spatial soundstage room calibration",
          "Zero commercial interruption with offline vault storage",
        ],
        prices_paise: {
          monthly: 192500,
          quarterly: 518000,
          yearly: 1849900,
        },
        sovereign_points: 3000,
        sort_order: 4,
      },
    },
    {
      sku: "OTT-INFO-BOF",
      vendor: "The Information",
      name: "The Information & BoF",
      description: "Prestige Insider Dossiers",
      pricePaise: 4800000n,
      billingPeriod: "yearly",
      cashbackPercent: 2.0,
      badge: null,
      isTrending: false,
      featuresJson: {
        item_type: "plan",
        slug: "information-bof",
        code: "TI",
        subtitle: "Prestige Insider Dossiers",
        suite_category: "intelligence",
        featured: false,
        seats: 3,
        seats_label: "3 Concurrent Logins",
        features: [
          "Proprietary Silicon Valley & Wall Street M&A scoops",
          "Exclusive invite-only global founder video briefings",
          "Executive database directory & direct Slack access",
        ],
        prices_paise: {
          monthly: 499500,
          quarterly: 1344000,
          yearly: 4800000,
        },
        sovereign_points: 7500,
        sort_order: 5,
      },
    },
    {
      sku: "OTT-YT-SPOT",
      vendor: "Google & Spotify",
      name: "YouTube & Spotify HiFi",
      description: "Corporate Executive Audio",
      pricePaise: 1299900n,
      billingPeriod: "yearly",
      cashbackPercent: 1.0,
      badge: null,
      isTrending: false,
      featuresJson: {
        item_type: "plan",
        slug: "youtube-spotify",
        code: "Y",
        subtitle: "Corporate Executive Audio",
        suite_category: "media",
        featured: false,
        seats: 6,
        seats_label: "6 Registered Devices",
        features: [
          "Commercial-free YouTube with 4K offline screening",
          "Spotify Studio 24-bit/192kHz Hi-Res FLAC streaming",
          "Cross-device background listening & lossless car audio",
        ],
        prices_paise: {
          monthly: 135000,
          quarterly: 364000,
          yearly: 1299900,
        },
        sovereign_points: 2000,
        sort_order: 6,
      },
    },
    {
      sku: "OTT-BND-TRIO",
      vendor: "Aura Syndicate",
      name: "The C-Suite Global Intelligence Trio",
      description: "Bloomberg Professional + Financial Times Syndicate + The Information Executive.",
      pricePaise: 19500000n,
      billingPeriod: "yearly",
      cashbackPercent: 3.0,
      badge: "SAVE 28%",
      isTrending: true,
      featuresJson: {
        item_type: "bundle",
        slug: "trio-bundle",
        code: "SB",
        subtitle: "Bloomberg Professional + Financial Times Syndicate + The Information Executive.",
        save_badge: "SAVE 28%",
        billing_note: "Single Tax Invoice",
        cta_label: "Upgrade to Trio Bundle ⚡",
        seats: 18,
        seats_label: "Syndicate Bundle",
        included_skus: ["OTT-BBG-PRO", "OTT-FT-ECON", "OTT-INFO-BOF"],
        prices_paise: {
          monthly: 2030000,
          quarterly: 5460000,
          yearly: 19500000,
        },
        original_prices_paise: {
          monthly: 2478300,
          quarterly: 6664000,
          yearly: 23799900,
        },
        sovereign_points: 10000,
        sort_order: 1,
      },
    },
    {
      sku: "OTT-BND-LIFE",
      vendor: "Aura Syndicate",
      name: "The Ultramodern Family Lifestyle Bundle",
      description: "Apple One Premier + Netflix Ultra-HD 4K + Spotify HiFi Studio Master.",
      pricePaise: 5200000n,
      billingPeriod: "yearly",
      cashbackPercent: 2.5,
      badge: "SAVE 22%",
      isTrending: true,
      featuresJson: {
        item_type: "bundle",
        slug: "lifestyle-bundle",
        code: "SB",
        subtitle: "Apple One Premier + Netflix Ultra-HD 4K + Spotify HiFi Studio Master.",
        save_badge: "SAVE 22%",
        billing_note: "Single Tax Invoice",
        cta_label: "Upgrade to Lifestyle Bundle ⚡",
        seats: 16,
        seats_label: "Syndicate Bundle",
        included_skus: ["OTT-APPLE-ONE", "OTT-NFLX-DSNY", "OTT-YT-SPOT"],
        prices_paise: {
          monthly: 542000,
          quarterly: 1456000,
          yearly: 5200000,
        },
        original_prices_paise: {
          monthly: 707500,
          quarterly: 1904000,
          yearly: 6799800,
        },
        sovereign_points: 10000,
        sort_order: 2,
      },
    },
    {
      sku: "OTT-ADD-KEYCARD",
      vendor: "Aura Security",
      name: "Encrypted Multi-Token Keycard",
      description: "Hardware FIDO2 biometric security keys (Pack of 5).",
      pricePaise: 850000n,
      billingPeriod: "one_time",
      cashbackPercent: 0,
      badge: null,
      isTrending: false,
      featuresJson: {
        item_type: "addon",
        slug: "keycard",
        subtitle: "Hardware FIDO2 biometric security keys (Pack of 5).",
        default_selected: true,
        complimentary: false,
        sort_order: 1,
      },
    },
    {
      sku: "OTT-ADD-LIAISON",
      vendor: "Aura Concierge",
      name: "Priority 24/7 Technical Liaison",
      description: "Dedicated desk for Patron Tier #8821 terminals.",
      pricePaise: 0n,
      billingPeriod: "one_time",
      cashbackPercent: 0,
      badge: "Complimentary",
      isTrending: false,
      featuresJson: {
        item_type: "addon",
        slug: "liaison",
        subtitle: "Dedicated desk for Patron Tier #8821 terminals.",
        default_selected: true,
        complimentary: true,
        sort_order: 2,
      },
    },
  ];

  for (const p of ottProducts) {
    await client.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: {
        categoryId: ottCategory.id,
        sku: p.sku,
        vendor: p.vendor,
        name: p.name,
        description: p.description,
        pricePaise: p.pricePaise,
        billingPeriod: p.billingPeriod,
        cashbackPercent: p.cashbackPercent,
        badge: p.badge,
        featuresJson: p.featuresJson,
        isTrending: p.isTrending,
        isActive: true,
      },
    });
  }

  await client.coupon.upsert({
    where: { code: "PATRON_ELITE_10" },
    update: {},
    create: {
      code: "PATRON_ELITE_10",
      description: "-10% Institutional Rebate Active",
      discountType: "percent",
      value: 10n,
      appliesTo: "subscription",
      isActive: true,
    },
  });

  if (demoUser) {
    const subscriptionUserId = await resolveDomainUserId(
      client,
      "subscriptions",
      demoUser
    );
    const subCount = await client.subscription.count({
      where: { userId: subscriptionUserId },
    });
    if (subCount === 0) {
      const seededSkus = [
        { sku: "OTT-BBG-PRO", seats: 5 },
        { sku: "OTT-FT-ECON", seats: 10 },
        { sku: "OTT-APPLE-ONE", seats: 6 },
        { sku: "OTT-INFO-BOF", seats: 3 },
      ];
      const startsOn = new Date();
      const endsOn = new Date(startsOn.getTime() + 365 * 24 * 60 * 60 * 1000);

      for (const item of seededSkus) {
        const prod = await client.product.findUnique({ where: { sku: item.sku } });
        if (prod) {
          await client.subscription.create({
            data: {
              userId: subscriptionUserId,
              productId: prod.id,
              billingPeriod: "yearly",
              seats: item.seats,
              startsOn,
              endsOn,
              autoRenew: true,
              status: "active",
            },
          });
        }
      }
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
