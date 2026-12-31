import { AppError } from "../middlewares/error.middleware";
import repository from "../repositories/gift-card.repository";
import type {
  CreateGiftCardPurchaseInput,
  GiftCardProductFilters,
} from "../types/gift-card.types";
import { rupeesToPaise } from "../utils/gift-card.utils";
 
class GiftCardService {
  getBrands() {
    return repository.getBrands();
  }
 
  getCategories() {
    return repository.getCategories();
  }
 
  getProducts(filters: GiftCardProductFilters) {
    return repository.getProducts(filters);
  }
 
  async getProduct(id: number) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Gift card product not found", 404);
    }
    const product = await repository.getProduct(id);
    if (!product) throw new AppError("Gift card product not found", 404);
    return product;
  }
 
  getDenominations(productId: number) {
    return repository.getDenominations(productId);
  }
 
  async createPurchase(userId: string, input: CreateGiftCardPurchaseInput) {
    const product = await repository.getProduct(input.productId);
    if (!product) throw new AppError("Gift card product not found", 404);
 
    const denomination = product.denominations.find(
      (item: (typeof product.denominations)[number]) =>
        item.id === input.denominationId,
    );
 
    if (!denomination) throw new AppError("Invalid denomination", 400);
 
    if (input.deliveryMethod === "email" && !input.recipientEmail) {
      throw new AppError("Recipient email is required", 400);
    }
 
    if (input.deliveryMethod === "sms" && !input.recipientPhone) {
      throw new AppError("Recipient phone is required", 400);
    }
 
    const purchaseInput = {
      ...input,
      amountPaise: denomination.amountPaise,
    };
 
    return repository.createPurchase(userId, purchaseInput);
  }
 
  getUserPurchases(userId: string) {
    return repository.getUserPurchases(userId);
  }
 
  getUserVouchers(userId: string) {
    return repository.getUserVouchers(userId);
  }
 
  redeemVoucher(userId: string, code: string, amount: number, reference?: string) {
    return repository.redeemVoucher(
      userId,
      code,
      rupeesToPaise(amount),
      reference,
    );
  }
 
  getPortfolioSummary(userId: string) {
    return repository.getPortfolioSummary(userId);
  }
}
 
export default new GiftCardService();