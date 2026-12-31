import crypto from "node:crypto";
import { Prisma, PrismaClient } from "@prisma/client";
import { AppError, ConflictError } from "../middlewares/error.middleware";

export type TransactionFilterType = "ALL" | "ADDED" | "SPENT" | "CASHBACK";

export interface TransactionQueryOptions {
  type: TransactionFilterType;
  search?: string;
  page: number;
  limit: number;
}

export interface TransactionExportOptions {
  type: TransactionFilterType;
  from?: Date;
  to?: Date;
}

const ADDED_TYPES = ["ADD_MONEY", "TOP_UP", "CREDIT", "DEPOSIT"];
const SPENT_TYPES = ["WITHDRAWAL", "DEBIT", "PAYMENT", "SWEEP"];
const CASHBACK_TYPES = ["CASHBACK", "REWARD"];

function getTypesForFilter(type: TransactionFilterType): string[] | undefined {
  switch (type) {
    case "ADDED":
      return ADDED_TYPES;
    case "SPENT":
      return SPENT_TYPES;
    case "CASHBACK":
      return CASHBACK_TYPES;
    case "ALL":
    default:
      return undefined;
  }
}

function generateReference(): string {
  return `UTR-${crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase()}`;
}

export class TreasuryRepository {
  constructor(private readonly db: PrismaClient) {}

  async getWallet(userId: number) {
    return this.db.treasuryWallet.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
  }

  async getTransactions(walletId: number, options: TransactionQueryOptions) {
    const where: Prisma.TreasuryTransactionWhereInput = { walletId };

    const types = getTypesForFilter(options.type);
    if (types) {
      where.type = { in: types };
    }

    if (options.search) {
      where.OR = [
        { description: { contains: options.search, mode: "insensitive" } },
        { reference: { contains: options.search, mode: "insensitive" } },
        { transactionRef: { contains: options.search, mode: "insensitive" } },
      ];
    }

    const skip = (options.page - 1) * options.limit;

    const [items, total] = await Promise.all([
      this.db.treasuryTransaction.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: options.limit,
      }),
      this.db.treasuryTransaction.count({ where }),
    ]);

    return { items, total };
  }

  async getTransactionsForExport(
    walletId: number,
    options: TransactionExportOptions,
  ) {
    const where: Prisma.TreasuryTransactionWhereInput = { walletId };

    const types = getTypesForFilter(options.type);
    if (types) {
      where.type = { in: types };
    }

    if (options.from || options.to) {
      where.createdAt = {
        ...(options.from ? { gte: options.from } : {}),
        ...(options.to ? { lte: options.to } : {}),
      };
    }

    return this.db.treasuryTransaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 5000,
    });
  }

  async getSpendSummary(
    walletId: number,
    dailyStart: Date,
    monthlyStart: Date,
  ) {
    const [dailyAgg, monthlyAgg] = await Promise.all([
      this.db.treasuryTransaction.aggregate({
        where: {
          walletId,
          status: "COMPLETED",
          type: { in: SPENT_TYPES },
          createdAt: { gte: dailyStart },
        },
        _sum: { amountPaise: true },
      }),
      this.db.treasuryTransaction.aggregate({
        where: {
          walletId,
          status: "COMPLETED",
          type: { in: SPENT_TYPES },
          createdAt: { gte: monthlyStart },
        },
        _sum: { amountPaise: true },
      }),
    ]);

    return {
      dailySpentPaise: dailyAgg._sum.amountPaise ?? 0n,
      monthlySpentPaise: monthlyAgg._sum.amountPaise ?? 0n,
    };
  }

  async getUser(userId: number) {
    return this.db.userAccount.findUnique({
      where: { id: userId },
      include: {
        kycTier: true,
        membershipTier: true,
      },
    });
  }

  async createTransaction(
    walletId: number,
    amountPaise: bigint,
    type: "ADD_MONEY" | "WITHDRAWAL",
    options: {
      description?: string;
      reference?: string;
      idempotencyKey?: string;
    } = {},
  ) {
    if (amountPaise <= 0n) {
      throw new AppError("Transaction amount must be greater than zero", 400);
    }

    return this.db.$transaction(async (tx) => {
      if (options.idempotencyKey) {
        const existing = await tx.treasuryTransaction.findUnique({
          where: { idempotencyKey: options.idempotencyKey },
        });

        if (existing) {
          if (existing.walletId !== walletId) {
            throw new ConflictError("Idempotency key has already been used");
          }

          const currentWallet = await tx.treasuryWallet.findUnique({
            where: { id: walletId },
          });

          if (!currentWallet) {
            throw new AppError("Wallet not found", 404);
          }

          return {
            transaction: existing,
            wallet: currentWallet,
            idempotentReplay: true,
          };
        }
      }

      const wallet = await tx.treasuryWallet.findUnique({
        where: { id: walletId },
      });

      if (!wallet) {
        throw new AppError("Wallet not found", 404);
      }

      if (wallet.status !== "ACTIVE") {
        throw new AppError("Wallet is not active", 400);
      }

      if (type === "WITHDRAWAL" && wallet.availableBalancePaise < amountPaise) {
        throw new AppError("Insufficient wallet balance", 400);
      }

      const updatedWallet = await tx.treasuryWallet.update({
        where: { id: walletId },
        data: {
          availableBalancePaise:
            type === "ADD_MONEY"
              ? { increment: amountPaise }
              : { decrement: amountPaise },
        },
      });

      const transaction = await tx.treasuryTransaction.create({
        data: {
          walletId,
          type,
          amountPaise,
          status: "COMPLETED",
          description: options.description,
          reference: options.reference ?? generateReference(),
          idempotencyKey: options.idempotencyKey,
          isSimulated: true,
        },
      });

      await tx.walletLedgerEntry.create({
        data: {
          walletId,
          transactionId: transaction.id,
          entryType: type,
          amountPaise,
          balanceAfterPaise: updatedWallet.availableBalancePaise,
          description: options.description,
        },
      });

      return {
        transaction,
        wallet: updatedWallet,
        idempotentReplay: false,
      };
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  }

  async getAutoReload(userId: number) {
    return this.db.autoReloadRule.findUnique({
      where: { userId },
    });
  }

  async saveAutoReload(
    userId: number,
    data: {
      isEnabled: boolean;
      thresholdPaise: bigint;
      reloadAmountPaise: bigint;
      fundingSourceId?: number | null;
    },
  ) {
    return this.db.autoReloadRule.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  }

  async getAutoSweep(userId: number) {
    return this.db.autoSweepRule.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  async saveAutoSweep(
    userId: number,
    data: {
      isEnabled: boolean;
      triggerAmountPaise: bigint;
      sweepAmountPaise: bigint;
      destinationType: string;
      destinationId?: string;
    },
  ) {
    return this.db.autoSweepRule.create({
      data: { userId, ...data },
    });
  }

  async updateAutoSweep(
    userId: number,
    ruleId: number,
    data: {
      isEnabled?: boolean;
      triggerAmountPaise?: bigint;
      sweepAmountPaise?: bigint;
      destinationType?: string;
      destinationId?: string | null;
    },
  ) {
    const existing = await this.db.autoSweepRule.findFirst({
      where: { id: ruleId, userId },
    });

    if (!existing) {
      throw new AppError("Auto-sweep rule not found", 404);
    }

    return this.db.autoSweepRule.update({
      where: { id: ruleId },
      data,
    });
  }

  async deleteAutoSweep(userId: number, ruleId: number) {
    const existing = await this.db.autoSweepRule.findFirst({
      where: { id: ruleId, userId },
    });

    if (!existing) {
      throw new AppError("Auto-sweep rule not found", 404);
    }

    return this.db.autoSweepRule.delete({
      where: { id: ruleId },
    });
  }

  async getFundingSources(userId: number) {
    return this.db.treasuryFundingSource.findMany({
      where: { userId, status: "ACTIVE" },
      include: {
        bankAccount: {
          select: {
            id: true,
            accountId: true,
            iban: true,
            currency: true,
            balance: true,
          },
        },
      },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
    });
  }

  async getActiveFundingSource(userId: number, fundingSourceId: number) {
    return this.db.treasuryFundingSource.findFirst({
      where: { id: fundingSourceId, userId, status: "ACTIVE" },
    });
  }

  async createFundingSource(
    userId: number,
    data: {
      sourceType: string;
      bankAccountId?: number;
      upiId?: string;
      displayName?: string;
      isPrimary?: boolean;
    },
  ) {
    return this.db.$transaction(async (tx) => {
      if (data.bankAccountId) {
        const bankAccount = await tx.bankAccount.findFirst({
          where: { id: data.bankAccountId, user: { id: userId } },
        });

        if (!bankAccount) {
          throw new AppError("Linked bank account not found", 404);
        }
      }

      const activeCount = await tx.treasuryFundingSource.count({
        where: { userId, status: "ACTIVE" },
      });

      const shouldBePrimary = Boolean(data.isPrimary) || activeCount === 0;

      if (shouldBePrimary) {
        await tx.treasuryFundingSource.updateMany({
          where: { userId, status: "ACTIVE", isPrimary: true },
          data: { isPrimary: false },
        });
      }

      return tx.treasuryFundingSource.create({
        data: {
          userId,
          sourceType: data.sourceType,
          bankAccountId: data.bankAccountId,
          upiId: data.upiId,
          displayName: data.displayName,
          isPrimary: shouldBePrimary,
          isVerified: true,
          status: "ACTIVE",
        },
        include: {
          bankAccount: {
            select: {
              id: true,
              accountId: true,
              iban: true,
              currency: true,
              balance: true,
            },
          },
        },
      });
    });
  }

  async setPrimaryFundingSource(userId: number, sourceId: number) {
    return this.db.$transaction(async (tx) => {
      const existing = await tx.treasuryFundingSource.findFirst({
        where: { id: sourceId, userId, status: "ACTIVE" },
      });

      if (!existing) {
        throw new AppError("Funding source not found", 404);
      }

      await tx.treasuryFundingSource.updateMany({
        where: { userId, status: "ACTIVE", isPrimary: true },
        data: { isPrimary: false },
      });

      return tx.treasuryFundingSource.update({
        where: { id: sourceId },
        data: { isPrimary: true },
        include: {
          bankAccount: {
            select: {
              id: true,
              accountId: true,
              iban: true,
              currency: true,
              balance: true,
            },
          },
        },
      });
    });
  }

  async deleteFundingSource(userId: number, sourceId: number) {
    return this.db.$transaction(async (tx) => {
      const existing = await tx.treasuryFundingSource.findFirst({
        where: { id: sourceId, userId, status: "ACTIVE" },
      });

      if (!existing) {
        throw new AppError("Funding source not found", 404);
      }

      const removed = await tx.treasuryFundingSource.update({
        where: { id: sourceId },
        data: { status: "REMOVED", isPrimary: false },
      });

      if (existing.isPrimary) {
        const nextSource = await tx.treasuryFundingSource.findFirst({
          where: { userId, status: "ACTIVE" },
          orderBy: { createdAt: "desc" },
        });

        if (nextSource) {
          await tx.treasuryFundingSource.update({
            where: { id: nextSource.id },
            data: { isPrimary: true },
          });
        }
      }

      return removed;
    });
  }

  async getRewardsSummary(userId: number, monthStart: Date) {
    const [lifetimeAgg, monthAgg, redeemableAgg, recentRewards] =
      await Promise.all([
        this.db.cashbackReward.aggregate({
          where: {
            userId,
            status: { in: ["PENDING", "CREDITED"] },
          },
          _sum: { amountPaise: true },
        }),
        this.db.cashbackReward.aggregate({
          where: {
            userId,
            status: { in: ["PENDING", "CREDITED"] },
            createdAt: { gte: monthStart },
          },
          _sum: { amountPaise: true },
        }),
        this.db.cashbackReward.aggregate({
          where: {
            userId,
            status: "PENDING",
          },
          _sum: { amountPaise: true },
        }),
        this.db.cashbackReward.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
          take: 20,
        }),
      ]);

    return {
      lifetimeCashbackPaise: lifetimeAgg._sum.amountPaise ?? 0n,
      thisMonthCashbackPaise: monthAgg._sum.amountPaise ?? 0n,
      redeemableBalancePaise: redeemableAgg._sum.amountPaise ?? 0n,
      rewards: recentRewards,
    };
  }

  async redeemRewards(userId: number, walletId: number) {
    return this.db.$transaction(async (tx) => {
      const wallet = await tx.treasuryWallet.findUnique({
        where: { id: walletId },
      });

      if (!wallet) {
        throw new AppError("Wallet not found", 404);
      }

      if (wallet.status !== "ACTIVE") {
        throw new AppError("Wallet is not active", 400);
      }

      const pendingRewards = await tx.cashbackReward.findMany({
        where: { userId, status: "PENDING" },
        orderBy: { createdAt: "asc" },
      });

      if (pendingRewards.length === 0) {
        throw new AppError("No redeemable cashback balance available", 400);
      }

      const totalPaise = pendingRewards.reduce(
        (sum, reward) => sum + reward.amountPaise,
        0n,
      );

      let runningBalance = wallet.availableBalancePaise;
      const now = new Date();
      const createdTransactions = [];

      for (const reward of pendingRewards) {
        runningBalance += reward.amountPaise;

        const description =
          reward.description ?? "Cashback reward redemption";

        const txn = await tx.treasuryTransaction.create({
          data: {
            walletId,
            type: "CASHBACK",
            amountPaise: reward.amountPaise,
            status: "COMPLETED",
            description,
            reference: generateReference(),
            isSimulated: true,
          },
        });

        await tx.walletLedgerEntry.create({
          data: {
            walletId,
            transactionId: txn.id,
            entryType: "CASHBACK",
            amountPaise: reward.amountPaise,
            balanceAfterPaise: runningBalance,
            description,
          },
        });

        await tx.cashbackReward.update({
          where: { id: reward.id },
          data: {
            status: "CREDITED",
            creditedAt: now,
            transactionId: txn.id,
          },
        });

        createdTransactions.push(txn);
      }

      const updatedWallet = await tx.treasuryWallet.update({
        where: { id: walletId },
        data: {
          availableBalancePaise: runningBalance,
        },
      });

      return {
        redeemedCount: pendingRewards.length,
        redeemedAmountPaise: totalPaise,
        wallet: updatedWallet,
        transactions: createdTransactions,
      };
    }, {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    });
  }
}
