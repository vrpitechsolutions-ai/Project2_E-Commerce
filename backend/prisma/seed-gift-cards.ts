export async function seedGiftCards(prisma: any) {
  const categories = [
    {
      name: "Luxury Hospitality",
      slug: "luxury-hospitality",
      description: "Curated stays, spa retreats, and fine dining experiences.",
      sortOrder: 1,
    },
    {
      name: "Fine Dining",
      slug: "fine-dining",
      description: "Michelin-inspired and heritage dining gift cards.",
      sortOrder: 2,
    },
    {
      name: "Fashion & Couture",
      slug: "fashion-couture",
      description: "Designer boutiques and bespoke luxury fashion houses.",
      sortOrder: 3,
    },
  ];

  const categoryMap = new Map<string, number>();
  for (const cat of categories) {
    const row = await prisma.giftCardCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { ...cat, isActive: true },
    });
    categoryMap.set(cat.slug, row.id);
  }

  const brands = [
    {
      name: "Taj Hotels & Palaces",
      slug: "taj-hotels",
      description: "Iconic Indian luxury hotels, palaces, and resorts.",
      websiteUrl: "https://www.tajhotels.com",
    },
    {
      name: "The Oberoi Group",
      slug: "oberoi-group",
      description: "Award-winning luxury hotels and private retreats.",
      websiteUrl: "https://www.oberoihotels.com",
    },
    {
      name: "Sabyasachi",
      slug: "sabyasachi",
      description: "Bespoke Indian couture, jewellery, and accessories.",
      websiteUrl: "https://www.sabyasachi.com",
    },
  ];

  const brandMap = new Map<string, number>();
  for (const brand of brands) {
    const row = await prisma.giftCardBrand.upsert({
      where: { slug: brand.slug },
      update: {},
      create: { ...brand, isActive: true },
    });
    brandMap.set(brand.slug, row.id);
  }

  const products = [
    {
      sku: "AURA-GC-TAJ-01",
      name: "Taj Experiences E-Gift Card",
      description: "Redeemable across Taj stays, dining, and J Wellness Circle spas.",
      brandSlug: "taj-hotels",
      categorySlug: "luxury-hospitality",
      denominationsPaise: [100000n, 250000n, 500000n, 1000000n],
    },
    {
      sku: "AURA-GC-OBR-01",
      name: "Oberoi Dining & Stay Pass",
      description: "Enjoy curated dining and luxury stays at Oberoi properties.",
      brandSlug: "oberoi-group",
      categorySlug: "fine-dining",
      denominationsPaise: [250000n, 500000n, 1000000n],
    },
    {
      sku: "AURA-GC-SAB-01",
      name: "Sabyasachi Atelier Gift Card",
      description: "Bespoke gifting for heritage couture and fine jewellery.",
      brandSlug: "sabyasachi",
      categorySlug: "fashion-couture",
      denominationsPaise: [500000n, 1000000n, 2500000n],
    },
  ];

  for (const item of products) {
    const product = await prisma.giftCardProduct.upsert({
      where: { sku: item.sku },
      update: {},
      create: {
        sku: item.sku,
        name: item.name,
        description: item.description,
        brandId: brandMap.get(item.brandSlug)!,
        categoryId: categoryMap.get(item.categorySlug)!,
        isActive: true,
      },
    });

    for (const amountPaise of item.denominationsPaise) {
      await prisma.giftCardDenomination.upsert({
        where: {
          productId_amountPaise: {
            productId: product.id,
            amountPaise,
          },
        },
        update: {},
        create: {
          productId: product.id,
          amountPaise,
          isActive: true,
        },
      });
    }
  }

  const testVoucherCode = "SGV-12AB34CD56EF";
  const seedTestVoucher = process.env.NODE_ENV !== "production";

  if (seedTestVoucher) {
    const testUser = await prisma.userAccount.findUnique({
      where: { email: "client@auraluxe.com" },
    });
    if (!testUser) {
      throw new Error(
        "Cannot seed gift-card voucher: demo user client@auraluxe.com was not found",
      );
    }

    const existingVoucher = await prisma.giftCardVoucher.findUnique({
      where: { voucherCode: testVoucherCode },
      include: { purchase: true },
    });
    if (existingVoucher) {
      if (existingVoucher.purchase.userId !== testUser.userId) {
        throw new Error(`Cannot seed ${testVoucherCode}: voucher belongs to another user`);
      }
    } else {
      const product = await prisma.giftCardProduct.findUnique({
        where: { sku: "AURA-GC-TAJ-01" },
      });
      if (!product) {
        throw new Error(
          "Cannot seed gift-card voucher: Taj gift-card product was not found",
        );
      }

      const denomination = await prisma.giftCardDenomination.findUnique({
        where: {
          productId_amountPaise: {
            productId: product.id,
            amountPaise: 100000n,
          },
        },
      });
      if (!denomination) {
        throw new Error(
          "Cannot seed gift-card voucher: INR 1,000 denomination was not found",
        );
      }

      await prisma.$transaction(async (tx: any) => {
        const purchase = await tx.giftCardPurchase.create({
          data: {
            userId: testUser.userId,
            userAccountId: testUser.id,
            productId: product.id,
            denominationId: denomination.id,
            amountPaise: 100000n,
            recipientName: testUser.fullName,
            recipientEmail: testUser.email,
            paymentSource: "seed",
            paymentReference: "TEST-GIFT-CARD-SEED",
            status: "completed",
          },
        });

        await tx.giftCardVoucher.create({
          data: {
            purchaseId: purchase.purchaseId,
            voucherCode: testVoucherCode,
            amountPaise: 100000n,
            status: "active",
          },
        });
      });
    }
  }

  const [catCount, brandCount, prodCount, denomCount] = await Promise.all([
    prisma.giftCardCategory.count(),
    prisma.giftCardBrand.count(),
    prisma.giftCardProduct.count(),
    prisma.giftCardDenomination.count(),
  ]);

  const voucherSeedMessage = seedTestVoucher
    ? `test voucher ${testVoucherCode}`
    : "no test voucher in production";
  console.log(
    `Seeded gift cards: ${catCount} categories, ${brandCount} brands, ${prodCount} products, ${denomCount} denominations; ${voucherSeedMessage}.`,
  );
}
