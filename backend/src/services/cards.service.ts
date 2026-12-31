import type { CardProduct, CartEntry, IssuedCard, UserAccount } from "@prisma/client";
import { AppError, ConflictError, ForbiddenError } from "../middlewares/error.middleware";
import {
  CardsRepository,
  type CardApplicationWithProduct,
} from "../repositories/cards.repository";
import type {
  AddCartItemInput,
  CreateApplicationInput,
  ListCardsQueryInput,
  PreCheckInput,
  UpdateCartItemInput,
} from "../validators/cards.validator";

function paiseToInr(paise: bigint | null): number | null {
  if (paise === null) return null;
  return Number(paise) / 100;
}

function formatCardProduct(c: CardProduct) {
  return {
    id: c.id,
    issuer: c.issuer,
    name: c.name,
    tier_label: c.tierLabel,
    network: c.network,
    material: c.material,
    annual_fee_paise: c.annualFeePaise.toString(),
    annual_fee_inr: paiseToInr(c.annualFeePaise),
    fee_waiver_spend_paise: c.feeWaiverSpendPaise?.toString() ?? null,
    fee_waiver_spend_inr: paiseToInr(c.feeWaiverSpendPaise),
    reward_type: c.rewardType,
    reward_rate: c.rewardRate,
    forex_markup_pct: c.forexMarkupPct,
    min_income_paise: c.minIncomePaise?.toString() ?? null,
    min_income_inr: paiseToInr(c.minIncomePaise),
    benefits: c.benefitsJson,
    is_active: c.isActive,
  };
}

function formatIssuedCard(c: IssuedCard) {
  return {
    card_id: c.cardId,
    masked_pan: c.maskedPan,
    card_type: c.cardType,
    status: c.status,
    created_at: c.createdAt.toISOString(),
  };
}

function formatApplication(a: CardApplicationWithProduct) {
  return {
    id: a.id,
    card_product_id: a.cardProductId,
    card_name: a.cardProduct.name,
    issuer: a.cardProduct.issuer,
    declared_income_inr: paiseToInr(a.declaredIncomePaise),
    preapproved_limit_inr: paiseToInr(a.preapprovedLimitPaise),
    linked_bank_id: a.linkedBankId,
    status: a.status,
    created_at: a.createdAt.toISOString(),
    decided_at: a.decidedAt?.toISOString() ?? null,
  };
}

function formatCartEntry(e: CartEntry) {
  const unitPrice = Number(e.unitPrice);
  return {
    id: e.id,
    product_sku: e.productSku,
    product_name: e.productName,
    unit_price: unitPrice.toFixed(2),
    quantity: e.quantity,
    line_total: (unitPrice * e.quantity).toFixed(2),
    created_at: e.createdAt.toISOString(),
  };
}

function computePreapprovedLimitPaise(declaredIncomePaise: bigint): bigint {
  // Server-computed conservative pre-approval: 25% of annual income, capped at ₹25,00,000
  const cap = 250_000_000n;
  const computed = declaredIncomePaise / 4n;
  return computed > cap ? cap : computed;
}

export class CardsService {
  constructor(private readonly repo: CardsRepository) {}

  async listCards(query: ListCardsQueryInput) {
    const { items, total } = await this.repo.listCardProducts(query);
    return {
      items: items.map(formatCardProduct),
      total,
      limit: query.limit,
      offset: query.offset,
    };
  }

  async getCardById(id: number) {
    const card = await this.repo.findCardProductById(id);
    if (!card) {
      throw new AppError("Card product not found.", 404);
    }
    return formatCardProduct(card);
  }

  async listIssuedCards(user: UserAccount) {
    const cards = await this.repo.listIssuedCards(user.userId);
    return cards.map(formatIssuedCard);
  }

  async preCheck(user: UserAccount, input: PreCheckInput) {
    const card = await this.repo.findCardProductById(input.card_product_id);
    if (!card) {
      throw new AppError("Card product not found.", 404);
    }

    const declaredIncomePaise = BigInt(Math.round(input.declared_income * 100));
    const minIncomePaise = card.minIncomePaise ?? 0n;
    const eligible = declaredIncomePaise >= minIncomePaise;
    const preapprovedLimitPaise = eligible ? computePreapprovedLimitPaise(declaredIncomePaise) : 0n;

    await this.repo.createApplication({
      userIntId: user.id,
      cardProductId: card.id,
      declaredIncomePaise,
      preapprovedLimitPaise,
      status: "pre_check",
    });

    return {
      card_product_id: card.id,
      card_name: card.name,
      eligible,
      min_income_inr: paiseToInr(minIncomePaise),
      declared_income_inr: paiseToInr(declaredIncomePaise),
      preapproved_limit_inr: paiseToInr(preapprovedLimitPaise),
    };
  }

  async applyForCard(user: UserAccount, input: CreateApplicationInput) {
    const card = await this.repo.findCardProductById(input.card_product_id);
    if (!card) {
      throw new AppError("Card product not found.", 404);
    }

    const existing = await this.repo.findActiveApplication(user.id, card.id);
    if (existing) {
      throw new ConflictError("You already have an active application for this card.");
    }

    const declaredIncomePaise = BigInt(Math.round(input.declared_income * 100));
    const preapprovedLimitPaise =
      declaredIncomePaise >= (card.minIncomePaise ?? 0n)
        ? computePreapprovedLimitPaise(declaredIncomePaise)
        : 0n;

    const app = await this.repo.createApplication({
      userIntId: user.id,
      cardProductId: card.id,
      declaredIncomePaise,
      linkedBankId: input.linked_bank_id,
      preapprovedLimitPaise,
      status: "applied",
    });

    return formatApplication(app);
  }

  async listApplications(user: UserAccount) {
    const apps = await this.repo.listApplicationsByUser(user.id);
    return apps.map(formatApplication);
  }

  async getCart(user: UserAccount) {
    const entries = await this.repo.listCartEntries(user.userId);
    const items = entries.map(formatCartEntry);
    const subtotal = entries.reduce((sum, e) => sum + Number(e.unitPrice) * e.quantity, 0);
    const itemCount = entries.reduce((sum, e) => sum + e.quantity, 0);

    return {
      items,
      item_count: itemCount,
      subtotal: subtotal.toFixed(2),
      currency: "INR",
    };
  }

  async addCartItem(user: UserAccount, input: AddCartItemInput) {
    const existing = await this.repo.findCartEntryBySku(user.userId, input.product_sku);
    if (existing) {
      const nextQty = Math.min(20, existing.quantity + input.quantity);
      const updated = await this.repo.updateCartEntryQuantity(existing.id, nextQty);
      return formatCartEntry(updated);
    }

    const created = await this.repo.createCartEntry({
      userUuid: user.userId,
      productSku: input.product_sku,
      productName: input.product_name,
      unitPrice: input.unit_price,
      quantity: input.quantity,
    });
    return formatCartEntry(created);
  }

  async updateCartItem(user: UserAccount, itemId: number, input: UpdateCartItemInput) {
    const existing = await this.repo.findCartEntryById(itemId);
    if (!existing) {
      throw new AppError("Cart item not found.", 404);
    }
    if (existing.userId !== user.userId) {
      throw new ForbiddenError("You do not have access to this cart item.");
    }
    const updated = await this.repo.updateCartEntryQuantity(itemId, input.quantity);
    return formatCartEntry(updated);
  }

  async removeCartItem(user: UserAccount, itemId: number) {
    const existing = await this.repo.findCartEntryById(itemId);
    if (!existing) {
      throw new AppError("Cart item not found.", 404);
    }
    if (existing.userId !== user.userId) {
      throw new ForbiddenError("You do not have access to this cart item.");
    }
    await this.repo.deleteCartEntry(itemId);
  }
}
