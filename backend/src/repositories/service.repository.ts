
import type { PrismaClient } from "@prisma/client";
import type {
  UpdateProfileInput,
  UpdateCredentialsInput
} from "../types/service.types";

export class ServiceRepository {
  constructor(private readonly db: PrismaClient) {}

  // Get user profile
  async getProfile(userId: string) {
    return this.db.userAccount.findUnique({
      where: { userId },
      select: {
        userId: true,
        fullName: true,
        displayName: true,
        title: true,
        email: true,
        phone: true,
        emailVerified: true,
        phoneVerified: true,
        role: true,
        status: true,
        createdAt: true
      }
    });
  }

  // Update user profile
  async updateProfile(userId: string, data: UpdateProfileInput) {
    return this.db.userAccount.update({
      where: { userId },
      data,
      select: {
        userId: true,
        fullName: true,
        displayName: true,
        title: true,
        phone: true,
        updatedAt: true
      }
    });
  }

  // Get account credentials
  async getCredentials(userId: string) {
    return this.db.userAccount.findUnique({
      where: { userId },
      select: {
        email: true,
        phone: true,
        emailVerified: true,
        phoneVerified: true
      }
    });
  }

  // Update account credentials
  async updateCredentials(
    userId: string,
    data: UpdateCredentialsInput
  ) {
    return this.db.userAccount.update({
      where: { userId },
      data: {
        ...data,
        ...(data.email !== undefined ? { emailVerified: false } : {}),
        ...(data.phone !== undefined ? { phoneVerified: false } : {})
      },
      select: {
        email: true,
        phone: true,
        emailVerified: true,
        phoneVerified: true,
        updatedAt: true
      }
    });
  }

  // Get membership, KYC and vault summary
  async getMembership(userId: string) {
    const user = await this.db.userAccount.findUnique({
      where: { userId },
      select: {
        userId: true,
        fullName: true,
        membershipTierCode: true,
        kycTierLevel: true,
        kycStatus: true,
        status: true,

        membershipTier: {
          select: {
            code: true,
            name: true,
            cashbackMultiplier: true,
            perksJson: true
          }
        },

        kycTier: {
          select: {
            tier: true,
            name: true,
            dailyLimitPaise: true,
            monthlyLimitPaise: true,
            description: true
          }
        },

        bankAccounts: {
          select: {
            accountId: true,
            currency: true
          }
        },

        issuedCards: {
          select: {
            cardId: true,
            maskedPan: true,
            cardType: true,
            status: true
          }
        }
      }
    });

    if (!user) return null;

    return {
      ...user,
      kycTier: user.kycTier
        ? {
            ...user.kycTier,
            dailyLimitPaise: user.kycTier.dailyLimitPaise.toString(),
            monthlyLimitPaise: user.kycTier.monthlyLimitPaise.toString()
          }
        : null,

      vaultSummary: {
        linkedBankAccounts: user.bankAccounts.length,
        issuedCards: user.issuedCards.length
      }
    };
  }

  // Get security overview
  async getSecurity(userId: string) {
    const now = new Date();

    const [
      sessions,
      loginAttempts,
      auditLogs
    ] = await Promise.all([
      this.db.session.findMany({
        where: {
          userId,
          revokedAt: null,
          expiresAt: { gt: now }
        },
        select: {
          id: true,
          device: true,
          location: true,
          lastSeenAt: true,
          createdAt: true,
          expiresAt: true
        },
        orderBy: { createdAt: "desc" }
      }),

      this.db.loginAttempt.findMany({
        where: { userId },
        select: {
          method: true,
          success: true,
          reason: true,
          createdAt: true
        },
        orderBy: { createdAt: "desc" },
        take: 10
      }),

      this.db.auditLog.findMany({
        where: { userId },
        select: {
          action: true,
          entityType: true,
          createdAt: true
        },
        orderBy: { createdAt: "desc" },
        take: 10
      })
    ]);

    return {
      activeSessions: sessions,
      recentLoginAttempts: loginAttempts,
      recentSecurityActivity: auditLogs
    };
  }

  // Revoke a user's session
  async revokeSession(userId: string, sessionId: string) {
    const result = await this.db.session.updateMany({
      where: {
        id: sessionId,
        userId,
        revokedAt: null
      },
      data: {
        revokedAt: new Date()
      }
    });

    return { revoked: result.count > 0 };
  }
}
