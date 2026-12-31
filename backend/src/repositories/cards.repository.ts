import type {
  CardApplication,
  CardProduct,
  CartEntry,
  IssuedCard,
  Prisma,
  PrismaClient,
} from "@prisma/client";
import type { ListCardsQueryInput } from "../validators/cards.validator";

export type CardApplicationWithProduct = CardApplication & {
  cardProduct: CardProduct;
};

export class CardsRepository {
  constructor(private readonly db: PrismaClient) {}

  async listCardProducts(query: ListCardsQueryInput): Promise<{
    items: CardProduct[];
    total: number;
  }> {
    const where: Prisma.CardProductWhereInput = { isActive: true };

    if (query.issuer) {
      where.issuer = { contains: query.issuer, mode: "insensitive" };
    }
    if (query.material) {
      where.material = { contains: query.material, mode: "insensitive" };
    }
    if (query.reward_type) {
      where.rewardType = { contains: query.reward_type, mode: "insensitive" };
    }
    if (query.max_annual_fee !== undefined) {
      where.annualFeePaise = { lte: BigInt(Math.round(query.max_annual_fee * 100)) };
    }
    if (query.min_income !== undefined) {
      where.minIncomePaise = { lte: BigInt(Math.round(query.min_income * 100)) };
    }
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { issuer: { contains: query.search, mode: "insensitive" } },
        { tierLabel: { contains: query.search, mode: "insensitive" } },
        { material: { contains: query.search, mode: "insensitive" } },
      ];
    }

    const orderBy: Prisma.CardProductOrderByWithRelationInput =
      query.sort === "fee_asc"
        ? { annualFeePaise: "asc" }
        : query.sort === "fee_desc"
          ? { annualFeePaise: "desc" }
          : { id: "asc" };

    const [items, total] = await this.db.$transaction([
      this.db.cardProduct.findMany({
        where,
        orderBy,
        take: query.limit,
        skip: query.offset,
      }),
      this.db.cardProduct.count({ where }),
    ]);

    return { items, total };
  }

  async findCardProductById(id: number): Promise<CardProduct | null> {
    return this.db.cardProduct.findFirst({ where: { id, isActive: true } });
  }

  async listIssuedCards(userUuid: string): Promise<IssuedCard[]> {
    return this.db.issuedCard.findMany({
      where: { userId: userUuid },
      orderBy: { createdAt: "desc" },
    });
  }

  async findActiveApplication(
    userIntId: number,
    cardProductId: number
  ): Promise<CardApplication | null> {
    return this.db.cardApplication.findFirst({
      where: {
        userId: userIntId,
        cardProductId,
        status: { in: ["applied", "in_review", "approved", "issued"] },
      },
    });
  }

  async createApplication(params: {
    userIntId: number;
    cardProductId: number;
    declaredIncomePaise: bigint;
    linkedBankId?: number;
    preapprovedLimitPaise: bigint;
    status: "pre_check" | "applied";
  }): Promise<CardApplicationWithProduct> {
    return this.db.cardApplication.create({
      data: {
        userId: params.userIntId,
        cardProductId: params.cardProductId,
        declaredIncomePaise: params.declaredIncomePaise,
        linkedBankId: params.linkedBankId ?? null,
        preapprovedLimitPaise: params.preapprovedLimitPaise,
        status: params.status,
      },
      include: { cardProduct: true },
    });
  }

  async listApplicationsByUser(userIntId: number): Promise<CardApplicationWithProduct[]> {
    return this.db.cardApplication.findMany({
      where: { userId: userIntId },
      include: { cardProduct: true },
      orderBy: { createdAt: "desc" },
    });
  }

  async listCartEntries(userUuid: string): Promise<CartEntry[]> {
    return this.db.cartEntry.findMany({
      where: { userId: userUuid },
      orderBy: { createdAt: "desc" },
    });
  }

  async findCartEntryBySku(userUuid: string, productSku: string): Promise<CartEntry | null> {
    return this.db.cartEntry.findFirst({
      where: { userId: userUuid, productSku },
    });
  }

  async findCartEntryById(id: number): Promise<CartEntry | null> {
    return this.db.cartEntry.findUnique({ where: { id } });
  }

  async createCartEntry(params: {
    userUuid: string;
    productSku: string;
    productName: string;
    unitPrice: number;
    quantity: number;
  }): Promise<CartEntry> {
    return this.db.cartEntry.create({
      data: {
        userId: params.userUuid,
        productSku: params.productSku,
        productName: params.productName,
        unitPrice: params.unitPrice,
        quantity: params.quantity,
      },
    });
  }

  async updateCartEntryQuantity(id: number, quantity: number): Promise<CartEntry> {
    return this.db.cartEntry.update({
      where: { id },
      data: { quantity },
    });
  }

  async deleteCartEntry(id: number): Promise<void> {
    await this.db.cartEntry.delete({ where: { id } });
  }
}
