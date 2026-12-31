import type {
  AutoReloadRule,
  AutoSweepRule,
  CashbackReward,
  Prisma,
  PrismaClient,
  TreasuryFundingSource,
  TreasuryTransaction,
  TreasuryWallet,
} from "@prisma/client";
import { AppError } from "../middlewares/error.middleware";
import {
  TreasuryRepository,
  type TransactionExportOptions,
  type TransactionQueryOptions,
} from "../repositories/treasury.repository";

type FundingSourceWithBank = TreasuryFundingSource & {
  bankAccount: {
    id: number;
    accountId: string;
    iban: string;
    currency: string;
    balance: Prisma.Decimal;
  } | null;
};

function toPaise(amountInRupees: number): bigint {
  if (!Number.isFinite(amountInRupees)) {
    throw new AppError("Invalid amount", 400);
  }
  return BigInt(Math.round(amountInRupees * 100));
}

function formatPaiseToRupees(paise: bigint): string {
  const isNegative = paise < 0n;
  const abs = isNegative ? -paise : paise;
  const rupees = abs / 100n;
  const remainder = abs % 100n;
  return `${isNegative ? "-" : ""}${rupees}.${remainder.toString().padStart(2, "0")}`;
}

function escapeCsvCell(raw: string | null | undefined): string {
  const value = raw ?? "";
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function getUtcWindowStarts() {
  const now = new Date();
  const dailyStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const monthlyStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  );
  return { dailyStart, monthlyStart };
}

function serializeWallet(wallet: TreasuryWallet) {
  return {
    ...wallet,
    availableBalancePaise: wallet.availableBalancePaise.toString(),
    lockedBalancePaise: wallet.lockedBalancePaise.toString(),
  };
}

function serializeTransaction(transaction: TreasuryTransaction) {
  return {
    ...transaction,
    amountPaise: transaction.amountPaise.toString(),
  };
}

function serializeAutoReload(rule: AutoReloadRule | null) {
  if (!rule) {
    return null;
  }
  return {
    ...rule,
    thresholdPaise: rule.thresholdPaise.toString(),
    reloadAmountPaise: rule.reloadAmountPaise.toString(),
  };
}

function serializeAutoSweep(rule: AutoSweepRule) {
  return {
    ...rule,
    triggerAmountPaise: rule.triggerAmountPaise.toString(),
    sweepAmountPaise: rule.sweepAmountPaise.toString(),
  };
}

function serializeFundingSource(source: FundingSourceWithBank) {
  return {
    ...source,
    bankAccount: source.bankAccount
      ? {
          ...source.bankAccount,
          balance: source.bankAccount.balance.toString(),
        }
      : null,
  };
}

function serializeReward(reward: CashbackReward) {
  return {
    ...reward,
    amountPaise: reward.amountPaise.toString(),
  };
}

export class TreasuryService {
  private repository: TreasuryRepository;

  constructor(private readonly db: PrismaClient) {
    this.repository = new TreasuryRepository(db);
  }

  async getWallet(userId: number) {
    const wallet = await this.repository.getWallet(userId);
    return serializeWallet(wallet);
  }

  async addMoney(
    userId: number,
    amount: number,
    options: {
      description?: string;
      fundingSourceId?: number;
      reference?: string;
      idempotencyKey?: string;
    } = {},
  ) {
    if (options.fundingSourceId) {
      const source = await this.repository.getActiveFundingSource(
        userId,
        options.fundingSourceId,
      );
      if (!source) {
        throw new AppError("Selected funding source not found or inactive", 404);
      }
    }

    const wallet = await this.repository.getWallet(userId);

    const result = await this.repository.createTransaction(
      wallet.id,
      toPaise(amount),
      "ADD_MONEY",
      {
        description: options.description ?? "Simulated wallet deposit",
        reference: options.reference,
        idempotencyKey: options.idempotencyKey,
      },
    );

    return {
      transaction: serializeTransaction(result.transaction),
      wallet: serializeWallet(result.wallet),
      idempotentReplay: result.idempotentReplay,
    };
  }

  async withdrawMoney(
    userId: number,
    amount: number,
    options: {
      description?: string;
      fundingSourceId?: number;
      reference?: string;
      idempotencyKey?: string;
    } = {},
  ) {
    if (options.fundingSourceId) {
      const source = await this.repository.getActiveFundingSource(
        userId,
        options.fundingSourceId,
      );
      if (!source) {
        throw new AppError("Selected funding source not found or inactive", 404);
      }
    }

    const wallet = await this.repository.getWallet(userId);

    const result = await this.repository.createTransaction(
      wallet.id,
      toPaise(amount),
      "WITHDRAWAL",
      {
        description: options.description ?? "Simulated wallet withdrawal",
        reference: options.reference,
        idempotencyKey: options.idempotencyKey,
      },
    );

    return {
      transaction: serializeTransaction(result.transaction),
      wallet: serializeWallet(result.wallet),
      idempotentReplay: result.idempotentReplay,
    };
  }

  async getTransactions(userId: number, options: TransactionQueryOptions) {
    const wallet = await this.repository.getWallet(userId);

    const { items, total } = await this.repository.getTransactions(
      wallet.id,
      options,
    );

    return {
      items: items.map(serializeTransaction),
      pagination: {
        page: options.page,
        limit: options.limit,
        total,
        totalPages: Math.ceil(total / options.limit),
      },
    };
  }

  async exportTransactionsCsv(
    userId: number,
    options: TransactionExportOptions,
  ): Promise<string> {
    const wallet = await this.repository.getWallet(userId);
    const transactions = await this.repository.getTransactionsForExport(
      wallet.id,
      options,
    );

    const headers = [
      "Transaction Ref",
      "Date",
      "Type",
      "Amount (INR)",
      "Currency",
      "Status",
      "Reference",
      "Description",
      "Simulated",
    ];

    const rows = transactions.map((txn) =>
      [
        txn.transactionRef,
        txn.createdAt.toISOString(),
        txn.type,
        formatPaiseToRupees(txn.amountPaise),
        txn.currency,
        txn.status,
        txn.reference ?? "",
        txn.description ?? "",
        txn.isSimulated ? "true" : "false",
      ]
        .map(escapeCsvCell)
        .join(","),
    );

    return [headers.join(","), ...rows].join("\n");
  }

  async getLimits(userId: number) {
    const [user, wallet] = await Promise.all([
      this.repository.getUser(userId),
      this.repository.getWallet(userId),
    ]);

    if (!user || !user.kycTier) {
      throw new AppError("KYC limit information not found", 404);
    }

    const { dailyStart, monthlyStart } = getUtcWindowStarts();
    const { dailySpentPaise, monthlySpentPaise } =
      await this.repository.getSpendSummary(
        wallet.id,
        dailyStart,
        monthlyStart,
      );

    const dailyLimitPaise = user.kycTier.dailyLimitPaise;
    const monthlyLimitPaise = user.kycTier.monthlyLimitPaise;

    const dailyRemainingPaise =
      dailyLimitPaise > dailySpentPaise
        ? dailyLimitPaise - dailySpentPaise
        : 0n;
    const monthlyRemainingPaise =
      monthlyLimitPaise > monthlySpentPaise
        ? monthlyLimitPaise - monthlySpentPaise
        : 0n;

    return {
      kycStatus: user.kycStatus,
      kycTier: user.kycTierLevel,
      kycTierName: user.kycTier.name,
      dailyLimitPaise: dailyLimitPaise.toString(),
      dailySpentPaise: dailySpentPaise.toString(),
      dailyRemainingPaise: dailyRemainingPaise.toString(),
      monthlyLimitPaise: monthlyLimitPaise.toString(),
      monthlySpentPaise: monthlySpentPaise.toString(),
      monthlyRemainingPaise: monthlyRemainingPaise.toString(),
    };
  }

  async getAutoReload(userId: number) {
    const rule = await this.repository.getAutoReload(userId);
    return serializeAutoReload(rule);
  }

  async saveAutoReload(
    userId: number,
    data: {
      isEnabled: boolean;
      threshold: number;
      reloadAmount: number;
      fundingSourceId?: number | null;
    },
  ) {
    if (data.fundingSourceId) {
      const source = await this.repository.getActiveFundingSource(
        userId,
        data.fundingSourceId,
      );
      if (!source) {
        throw new AppError("Selected funding source not found or inactive", 404);
      }
    }

    const rule = await this.repository.saveAutoReload(userId, {
      isEnabled: data.isEnabled,
      thresholdPaise: toPaise(data.threshold),
      reloadAmountPaise: toPaise(data.reloadAmount),
      fundingSourceId: data.fundingSourceId,
    });
    return serializeAutoReload(rule);
  }

  async getAutoSweep(userId: number) {
    const rules = await this.repository.getAutoSweep(userId);
    return rules.map(serializeAutoSweep);
  }

  async saveAutoSweep(
    userId: number,
    data: {
      isEnabled: boolean;
      triggerAmount: number;
      sweepAmount: number;
      destinationType: string;
      destinationId?: string;
    },
  ) {
    const rule = await this.repository.saveAutoSweep(userId, {
      isEnabled: data.isEnabled,
      triggerAmountPaise: toPaise(data.triggerAmount),
      sweepAmountPaise: toPaise(data.sweepAmount),
      destinationType: data.destinationType,
      destinationId: data.destinationId,
    });
    return serializeAutoSweep(rule);
  }

  async updateAutoSweep(
    userId: number,
    ruleId: number,
    data: {
      isEnabled?: boolean;
      triggerAmount?: number;
      sweepAmount?: number;
      destinationType?: string;
      destinationId?: string | null;
    },
  ) {
    const rule = await this.repository.updateAutoSweep(userId, ruleId, {
      ...(data.isEnabled !== undefined ? { isEnabled: data.isEnabled } : {}),
      ...(data.triggerAmount !== undefined
        ? { triggerAmountPaise: toPaise(data.triggerAmount) }
        : {}),
      ...(data.sweepAmount !== undefined
        ? { sweepAmountPaise: toPaise(data.sweepAmount) }
        : {}),
      ...(data.destinationType !== undefined
        ? { destinationType: data.destinationType }
        : {}),
      ...(data.destinationId !== undefined
        ? { destinationId: data.destinationId }
        : {}),
    });
    return serializeAutoSweep(rule);
  }

  async deleteAutoSweep(userId: number, ruleId: number) {
    await this.repository.deleteAutoSweep(userId, ruleId);
    return { deleted: true, id: ruleId };
  }

  async getFundingSources(userId: number) {
    const sources = await this.repository.getFundingSources(userId);
    return sources.map(serializeFundingSource);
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
    const source = await this.repository.createFundingSource(userId, data);
    return serializeFundingSource(source);
  }

  async setPrimaryFundingSource(userId: number, sourceId: number) {
    const source = await this.repository.setPrimaryFundingSource(
      userId,
      sourceId,
    );
    return serializeFundingSource(source);
  }

  async deleteFundingSource(userId: number, sourceId: number) {
    await this.repository.deleteFundingSource(userId, sourceId);
    return { deleted: true, id: sourceId };
  }

  async getRewards(userId: number) {
    const { monthlyStart } = getUtcWindowStarts();
    const [user, summary] = await Promise.all([
      this.repository.getUser(userId),
      this.repository.getRewardsSummary(userId, monthlyStart),
    ]);

    return {
      membershipTier: user?.membershipTier?.code ?? null,
      membershipTierName: user?.membershipTier?.name ?? null,
      cashbackMultiplier: user?.membershipTier?.cashbackMultiplier ?? 1.0,
      lifetimeCashbackPaise: summary.lifetimeCashbackPaise.toString(),
      thisMonthCashbackPaise: summary.thisMonthCashbackPaise.toString(),
      redeemableBalancePaise: summary.redeemableBalancePaise.toString(),
      recentRewards: summary.rewards.map(serializeReward),
    };
  }

  async redeemRewards(userId: number) {
    const wallet = await this.repository.getWallet(userId);
    const result = await this.repository.redeemRewards(userId, wallet.id);

    return {
      redeemedCount: result.redeemedCount,
      redeemedAmountPaise: result.redeemedAmountPaise.toString(),
      wallet: serializeWallet(result.wallet),
      transactions: result.transactions.map(serializeTransaction),
    };
  }
}
