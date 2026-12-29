
import { randomUUID } from "crypto";
import type { PrismaClient } from "@prisma/client";

import { razorpayService } from "../services/razorpay.service";

import type {
  CheckoutPreviewInput,
  RechargeInput,
  CreateSubscriberLineInput,
  CreatePaymentOrderInput,
  VerifyPaymentInput,
} from "../validators/invoicing.validator";

export class InvoicingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private async getInternalUserId(userId: string): Promise<number> {
    const user = await this.prisma.userAccount.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!user) throw new Error("User account not found");

    return user.id;
  }

  // Safely convert BigInt values, including nested values, to strings.
  private serializeBigInts(value: any): any {
    if (typeof value === "bigint") {
      return value.toString();
    }

    if (value instanceof Date) {
      return value;
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.serializeBigInts(item));
    }

    if (value !== null && typeof value === "object") {
      const prototype = Object.getPrototypeOf(value);

      // Preserve objects such as Prisma Decimal instances.
      if (prototype !== Object.prototype && prototype !== null) {
        return value;
      }

      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [
          key,
          this.serializeBigInts(item),
        ])
      );
    }

    return value;
  }

  // 1. Payment Cards
  async getCards(userId: string) {
    return this.prisma.issuedCard.findMany({
      where: { userId },
      select: {
        cardId: true,
        maskedPan: true,
        cardType: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // 2. Bank Accounts
  async getBankAccounts(userId: string) {
    const accounts = await this.prisma.bankAccount.findMany({
      where: { userId },
      select: {
        accountId: true,
        currency: true,
        balance: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return accounts.map((account) => ({
      ...account,
      balance: account.balance.toString(),
    }));
  }

  // 3. Cart
  async getCart(userId: string) {
    const items = await this.prisma.cartEntry.findMany({
      where: { userId },
      select: {
        id: true,
        productSku: true,
        productName: true,
        unitPrice: true,
        quantity: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return items.map((item) => ({
      ...item,
      unitPrice: item.unitPrice.toString(),
      totalPrice: (
        Number(item.unitPrice.toString()) * item.quantity
      ).toFixed(2),
    }));
  }

  // 4. Recent Transactions
  async getRecentTransactions(userId: string) {
    const transactions = await this.prisma.activityLedger.findMany({
      where: { userId },
      select: {
        txId: true,
        title: true,
        subtitle: true,
        amount: true,
        amountDisplay: true,
        isCredit: true,
        category: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    return transactions.map((transaction) => ({
      ...transaction,
      amount: transaction.amount.toString(),
    }));
  }

  // 5. Invoicing Overview
  async getOverview(userId: string) {
    const [cards, bankAccounts, cart, recentTransactions] =
      await Promise.all([
        this.getCards(userId),
        this.getBankAccounts(userId),
        this.getCart(userId),
        this.getRecentTransactions(userId),
      ]);

    return {
      cards,
      bankAccounts,
      cart,
      recentTransactions,
    };
  }

  // 6. Subscriber Details
  async getSubscriberDetails(userId: string) {
    const internalUserId = await this.getInternalUserId(userId);

    return this.prisma.savedLine.findMany({
      where: { userId: internalUserId },
      include: {
        operator: {
          select: {
            id: true,
            name: true,
            type: true,
            circle: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // 7. Create Subscriber Line
  async createSubscriberLine(
    userId: string,
    input: CreateSubscriberLineInput
  ) {
    const internalUserId = await this.getInternalUserId(userId);

    const operator = await this.prisma.telecomOperator.findUnique({
      where: { id: input.operatorId },
      select: { id: true, type: true },
    });

    if (!operator) throw new Error("Telecom operator not found");

    if (operator.type.trim().toLowerCase() !== input.lineType) {
      throw new Error("Operator type does not match subscriber line type");
    }

    const existingLine = await this.prisma.savedLine.findFirst({
      where: {
        userId: internalUserId,
        identifier: input.identifier,
      },
    });

    if (existingLine) {
      throw new Error("This subscriber line is already registered");
    }

    return this.prisma.savedLine.create({
      data: {
        userId: internalUserId,
        label: input.label,
        identifier: input.identifier,
        lineType: input.lineType,
        operatorId: input.operatorId,
        isSelf: input.isSelf,
      },
      include: {
        operator: {
          select: {
            id: true,
            name: true,
            type: true,
            circle: true,
          },
        },
      },
    });
  }

  // 8. Telecom Operators
  async getTelecomOperators() {
    return this.prisma.telecomOperator.findMany({
      orderBy: { name: "asc" },
    });
  }

  // 9. Recharge Plans
  async getRechargePlans(operatorId?: number) {
    return this.prisma.rechargePlan.findMany({
      where: {
        isActive: true,
        ...(operatorId !== undefined ? { operatorId } : {}),
      },
      include: {
        operator: {
          select: {
            id: true,
            name: true,
            type: true,
            circle: true,
          },
        },
      },
      orderBy: { pricePaise: "asc" },
    });
  }

  // 10. Registered Privileges
  async getRegisteredPrivileges(userId: string) {
    const internalUserId = await this.getInternalUserId(userId);

    return this.prisma.savedLine.findMany({
      where: { userId: internalUserId },
      select: {
        id: true,
        label: true,
        identifier: true,
        lineType: true,
        isSelf: true,
        operator: {
          select: {
            name: true,
            type: true,
            circle: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // 11. Checkout Preview
  async checkoutPreview(userId: string, input: CheckoutPreviewInput) {
    const internalUserId = await this.getInternalUserId(userId);

    const planId = Number(input.planId);
    const lineId = Number(input.subscriberLineId);

    if (
      !Number.isSafeInteger(planId) ||
      planId <= 0 ||
      !Number.isSafeInteger(lineId) ||
      lineId <= 0
    ) {
      throw new Error("Invalid recharge plan or subscriber line");
    }

    const [plan, line] = await Promise.all([
      this.prisma.rechargePlan.findFirst({
        where: { id: planId, isActive: true },
        include: {
          operator: {
            select: { id: true, name: true, type: true, circle: true },
          },
        },
      }),
      this.prisma.savedLine.findFirst({
        where: { id: lineId, userId: internalUserId },
        include: {
          operator: {
            select: { id: true, name: true, type: true, circle: true },
          },
        },
      }),
    ]);

    if (!plan) throw new Error("Recharge plan not found or inactive");
    if (!line) throw new Error("Subscriber line not found");

    if (line.operatorId !== plan.operatorId) {
      throw new Error("Selected plan does not match the subscriber operator");
    }

    if (input.couponCode) {
      throw new Error("Coupon discount calculation is not configured yet");
    }

    const [bankAccount, card] = await Promise.all([
      this.prisma.bankAccount.findFirst({
        where: { accountId: input.paymentSourceId, userId },
        select: { accountId: true, currency: true },
      }),
      this.prisma.issuedCard.findFirst({
        where: {
          cardId: input.paymentSourceId,
          userId,
          status: "active",
        },
        select: {
          cardId: true,
          maskedPan: true,
          cardType: true,
        },
      }),
    ]);

    if (!bankAccount && !card) {
      throw new Error("Valid payment source not found");
    }

    return {
      subscriber: {
        id: line.id,
        label: line.label,
        identifier: line.identifier,
        lineType: line.lineType,
      },
      operator: plan.operator,
      plan: {
        id: plan.id,
        pricePaise: plan.pricePaise.toString(),
        amount: (Number(plan.pricePaise) / 100).toFixed(2),
        validityDays: plan.validityDays,
        dataDesc: plan.dataDesc,
        voiceDesc: plan.voiceDesc,
        smsDesc: plan.smsDesc,
      },
      paymentSource: bankAccount
        ? {
            type: "bank_account",
            id: bankAccount.accountId,
            currency: bankAccount.currency,
          }
        : {
            type: "card",
            id: card!.cardId,
            maskedPan: card!.maskedPan,
            cardType: card!.cardType,
          },
      discountPaise: "0",
      totalPaise: plan.pricePaise.toString(),
    };
  }

  // 12. Create Razorpay Payment Order
  async createPaymentOrder(
    userId: string,
    input: CreatePaymentOrderInput
  ) {
    const internalUserId = await this.getInternalUserId(userId);

    const planId = Number(input.planId);
    const lineId = Number(input.subscriberLineId);

    if (
      !Number.isSafeInteger(planId) ||
      planId <= 0 ||
      !Number.isSafeInteger(lineId) ||
      lineId <= 0
    ) {
      throw new Error("Invalid recharge plan or subscriber line");
    }

    const [plan, line, gateway] = await Promise.all([
      this.prisma.rechargePlan.findFirst({
        where: { id: planId, isActive: true },
      }),
      this.prisma.savedLine.findFirst({
        where: { id: lineId, userId: internalUserId },
      }),
      this.prisma.gateway.findUnique({
        where: { code: "razorpay" },
      }),
    ]);

    if (!plan) throw new Error("Recharge plan not found or inactive");
    if (!line) throw new Error("Subscriber line not found");

    if (line.operatorId !== plan.operatorId) {
      throw new Error("Selected plan does not match the subscriber operator");
    }

    if (!gateway || !gateway.isEnabled || gateway.mode !== "sandbox") {
      throw new Error("Razorpay Sandbox gateway is not enabled");
    }

    const amountPaise = Number(plan.pricePaise);

    if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
      throw new Error("Invalid recharge plan amount");
    }

    const recharge = await this.prisma.recharge.create({
      data: {
        userId: internalUserId,
        lineId: line.id,
        planId: plan.id,
        basePaise: plan.pricePaise,
        discountPaise: 0n,
        cashbackPaise: 0n,
        netPaise: plan.pricePaise,
        status: "pending",
      },
    });

    try {
      const receipt = `r_${randomUUID().replace(/-/g, "")}`;

      const order = await razorpayService.createOrder(
        amountPaise,
        receipt
      );

      await this.prisma.paymentAttempt.create({
        data: {
          userId: internalUserId,
          rechargeId: recharge.id,
          gatewayId: gateway.id,
          provider: "razorpay",
          providerOrderId: order.id,
          amountPaise: plan.pricePaise,
          currency: "INR",
          status: "created",
        },
      });

      return {
        keyId: razorpayService.getKeyId(),
        orderId: order.id,
        amount: amountPaise,
        currency: "INR",
        planId: plan.id,
        subscriberLineId: line.id,
        rechargeId: recharge.id,
      };
    } catch (error) {
      await this.prisma.recharge.update({
        where: { id: recharge.id },
        data: { status: "failed" },
      });

      throw error;
    }
  }

  // 13. Shared payment finalization for API verification and webhooks.
  async finalizePayment(
    attemptId: bigint,
    paymentId: string,
    outcome: "captured" | "failed",
    signatureVerified = false
  ) {
    return this.prisma.$transaction(async (tx) => {
      const attempt = await tx.paymentAttempt.findUnique({
        where: { id: attemptId },
        include: {
          recharge: {
            include: {
              line: {
                select: {
                  identifier: true,
                  label: true,
                },
              },
            },
          },
          user: {
            select: { userId: true },
          },
        },
      });

      if (!attempt) throw new Error("Payment attempt not found");

      if (attempt.status === "captured") {
        if (
          outcome === "captured" &&
          attempt.providerPaymentId === paymentId
        ) {
          if (signatureVerified && !attempt.signatureVerified) {
            await tx.paymentAttempt.update({
              where: { id: attempt.id },
              data: { signatureVerified: true },
            });
          }

          return {
            processed: true,
            alreadyProcessed: true,
            status: "captured",
          };
        }

        if (outcome === "failed") {
          return {
            processed: true,
            alreadyProcessed: true,
            status: "captured",
          };
        }

        throw new Error("Payment attempt has already been processed");
      }

      const update = await tx.paymentAttempt.updateMany({
        where: {
          id: attempt.id,
          status: { not: "captured" },
        },
        data: {
          providerPaymentId: paymentId,
          status: outcome,
          ...(outcome === "captured"
            ? {
                signatureVerified:
                  attempt.signatureVerified || signatureVerified,
                failureReason: null,
              }
            : {
                failureReason: "Payment failed at Razorpay",
              }),
        },
      });

      if (update.count !== 1) {
        const latest = await tx.paymentAttempt.findUnique({
          where: { id: attempt.id },
        });

        if (
          latest?.status === "captured" &&
          outcome === "captured" &&
          latest.providerPaymentId === paymentId
        ) {
          if (signatureVerified && !latest.signatureVerified) {
            await tx.paymentAttempt.update({
              where: { id: latest.id },
              data: { signatureVerified: true },
            });
          }

          return {
            processed: true,
            alreadyProcessed: true,
            status: "captured",
          };
        }

        throw new Error("Payment attempt could not be updated");
      }

      if (attempt.rechargeId !== null) {
        await tx.recharge.update({
          where: { id: attempt.rechargeId },
          data: {
            status: outcome === "captured" ? "success" : "failed",
          },
        });
      }

      if (outcome === "captured" && attempt.recharge) {
        const amountRupees = Number(attempt.amountPaise) / 100;

        await tx.activityLedger.create({
          data: {
            userId: attempt.user.userId,
            title: "Recharge payment",
            subtitle: `${attempt.recharge.line.label} - ${attempt.recharge.line.identifier}`,
            amount: amountRupees,
            amountDisplay: `₹${amountRupees.toFixed(2)}`,
            isCredit: false,
            category: "Recharge",
            status: "Paid",
            tone: "positive",
          },
        });
      }

      return {
        processed: true,
        alreadyProcessed: false,
        status: outcome,
      };
    });
  }

  // 14. Verify Razorpay Payment
  async verifyPayment(userId: string, input: VerifyPaymentInput) {
    const internalUserId = await this.getInternalUserId(userId);

    const attempt = await this.prisma.paymentAttempt.findFirst({
      where: {
        providerOrderId: input.razorpay_order_id,
        userId: internalUserId,
        provider: "razorpay",
      },
    });

    if (!attempt) throw new Error("Payment order not found");

    if (
      attempt.status === "captured" &&
      attempt.providerPaymentId !== input.razorpay_payment_id
    ) {
      throw new Error("Payment order has already been processed");
    }

    if (
      attempt.status !== "created" &&
      attempt.status !== "captured"
    ) {
      throw new Error("Payment order is not eligible for verification");
    }

    const signatureValid = razorpayService.verifyPaymentSignature(
      input.razorpay_order_id,
      input.razorpay_payment_id,
      input.razorpay_signature
    );

    if (!signatureValid) {
      throw new Error("Invalid Razorpay payment signature");
    }

    const payment = await razorpayService.fetchPayment(
      input.razorpay_payment_id
    );

    if (payment.order_id !== attempt.providerOrderId) {
      throw new Error("Payment order ID does not match");
    }

    if (payment.amount !== Number(attempt.amountPaise)) {
      throw new Error("Payment amount does not match the order");
    }

    if (payment.currency !== attempt.currency) {
      throw new Error("Payment currency does not match the order");
    }

    if (payment.status !== "captured" || payment.captured !== true) {
      throw new Error("Payment has not been captured by Razorpay");
    }

    const result = await this.finalizePayment(
      attempt.id,
      input.razorpay_payment_id,
      "captured",
      true
    );

    return {
      verified: true,
      alreadyVerified: result.alreadyProcessed,
      orderId: attempt.providerOrderId,
      paymentId: input.razorpay_payment_id,
      status: "captured",
      amountPaise: attempt.amountPaise.toString(),
      currency: "INR",
    };
  }

  // 15. Process Recharge - Development Mock Fulfilment
  async processRecharge(userId: string, input: RechargeInput) {
    // Mock fulfilment must never run in production.
    if (
      process.env.NODE_ENV === "production" ||
      process.env.ENVIRONMENT === "production"
    ) {
      throw new Error(
        "Telecom recharge fulfilment provider is not configured"
      );
    }

    const internalUserId = await this.getInternalUserId(userId);

    const planId = Number(input.planId);
    const lineId = Number(input.subscriberLineId);
    const rechargeId = input.rechargeId;

    if (
      !Number.isSafeInteger(planId) ||
      planId <= 0 ||
      !Number.isSafeInteger(lineId) ||
      lineId <= 0 ||
      !Number.isSafeInteger(rechargeId) ||
      rechargeId <= 0
    ) {
      throw new Error("Invalid recharge, plan or subscriber line");
    }

    const recharge = await this.prisma.recharge.findFirst({
      where: {
        id: rechargeId,
        userId: internalUserId,
        planId,
        lineId,
      },
      include: {
        line: {
          select: {
            id: true,
            identifier: true,
            label: true,
          },
        },
        plan: {
          include: {
            operator: {
              select: {
                id: true,
                name: true,
                type: true,
              },
            },
          },
        },
      },
    });

    if (!recharge) {
      throw new Error("Recharge record not found for this user");
    }

    // A successful recharge must not be processed again.
    if (recharge.status === "success") {
      return {
        success: true,
        rechargeId: recharge.id,
        status: "success",
        fulfilmentMode: "mock",
        message:
          "This recharge is already marked successful. No new operator recharge was performed.",
      };
    }

    // This is a development simulation only.
    // It does not capture payment or contact a telecom operator.
    const updated = await this.prisma.recharge.updateMany({
      where: {
        id: recharge.id,
        userId: internalUserId,
        status: {
          in: ["pending", "failed"],
        },
      },
      data: {
        status: "success",
      },
    });

    if (updated.count !== 1) {
      throw new Error("Recharge is already being processed");
    }

    return {
      success: true,
      rechargeId: recharge.id,
      status: "success",
      fulfilmentMode: "mock",
      operator: recharge.plan.operator.name,
      subscriberNumber: recharge.line.identifier,
      planId: recharge.planId,
      amountPaise: recharge.netPaise.toString(),
      message:
        "Development simulation completed. No actual payment was captured and no actual operator recharge was performed.",
    };
  }

  // 16. Recharge History
  async getRechargeHistory(userId: string) {
    const internalUserId = await this.getInternalUserId(userId);

    const recharges = await this.prisma.recharge.findMany({
      where: { userId: internalUserId },
      include: {
        line: {
          select: {
            id: true,
            label: true,
            identifier: true,
            lineType: true,
          },
        },
        plan: {
          include: {
            operator: {
              select: {
                id: true,
                name: true,
                type: true,
                circle: true,
              },
            },
          },
        },
        coupon: {
          select: {
            code: true,
            description: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Convert every BigInt field in the complete response.
    return this.serializeBigInts(recharges);
  }
}
