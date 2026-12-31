
import { InvoicingRepository } from "../repositories/invoicing.repository";
import type {
  CheckoutPreviewInput,
  RechargeInput,
  CreateSubscriberLineInput,
  CreatePaymentOrderInput,
  VerifyPaymentInput,
} from "../validators/invoicing.validator";

export class InvoicingService {
  constructor(private readonly repository: InvoicingRepository) {}

  async getOverview(userId: string) {
    const data = await this.repository.getOverview(userId);

    return {
      ...data,
      summary: {
        totalCards: data.cards.length,
        activeCards: data.cards.filter(
          (card) => card.status.toLowerCase() === "active"
        ).length,
        totalBankAccounts: data.bankAccounts.length,
        totalCartItems: data.cart.reduce(
          (total, item) => total + item.quantity,
          0
        ),
        totalTransactions: data.recentTransactions.length,
      },
    };
  }

  async getCards(userId: string) {
    return this.repository.getCards(userId);
  }

  async getBankAccounts(userId: string) {
    return this.repository.getBankAccounts(userId);
  }

  async getCart(userId: string) {
    return this.repository.getCart(userId);
  }

  async getRecentTransactions(userId: string) {
    return this.repository.getRecentTransactions(userId);
  }

  async getSubscriberDetails(userId: string) {
    return this.repository.getSubscriberDetails(userId);
  }

  async createSubscriberLine(
    userId: string,
    input: CreateSubscriberLineInput
  ) {
    return this.repository.createSubscriberLine(userId, input);
  }

  async getTelecomOperators() {
    return this.repository.getTelecomOperators();
  }

  async getRechargePlans(operatorId?: number) {
    return this.repository.getRechargePlans(operatorId);
  }

  async getRegisteredPrivileges(userId: string) {
    return this.repository.getRegisteredPrivileges(userId);
  }

  async checkoutPreview(userId: string, input: CheckoutPreviewInput) {
    return this.repository.checkoutPreview(userId, input);
  }

  async processRecharge(userId: string, input: RechargeInput) {
    return this.repository.processRecharge(userId, input);
  }

  async getRechargeHistory(userId: string) {
    return this.repository.getRechargeHistory(userId);
  }

  // Razorpay: create a payment order using the selected plan.
  async createPaymentOrder(
    userId: string,
    input: CreatePaymentOrderInput
  ) {
    return this.repository.createPaymentOrder(userId, input);
  }

  // Razorpay: verify the payment signature and captured payment.
  async verifyPayment(
    userId: string,
    input: VerifyPaymentInput
  ) {
    return this.repository.verifyPayment(userId, input);
  }
}
