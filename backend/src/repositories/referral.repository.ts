import type { Prisma } from "@prisma/client";
import { prisma } from "../config/database.config";
import { ReferralStatus } from "../enums/referral.enum";

export class ReferralRepository {

  async findUserById(userId: string) {
    return prisma.userAccount.findUnique({
      where: { userId },
    });
  }

  async findUserByReferralCode(referralCode: string) {
    return prisma.userAccount.findUnique({
      where: { referralCode },
    });
  }

  async updateReferralCode(
    userId: string,
    referralCode: string
  ) {
    return prisma.userAccount.updateMany({
      where: {
        userId,
        referralCode: null,
      },
      data: { referralCode },
    });
  }

  async findExistingReferral(referredUserId: string) {
    return prisma.referral.findUnique({
      where: { referredUserId },
    });
  }

  async createReferral(
    referrerUserId: string,
    referredUserId: string,
    referralCode: string
  ) {
    return prisma.referral.create({
      data: {
        referrerUserId,
        referredUserId,
        referralCode,
        status: ReferralStatus.PENDING,
      },
    });
  }

  async findReferralById(id: string) {
    return prisma.referral.findUnique({
      where: { id },
    });
  }

  async listUserReferrals(
  userId: string,
  filters: {
    page: number;
    limit: number;
    search?: string;
    status?: Prisma.ReferralWhereInput["status"];
    rewardStatus?: Prisma.ReferralRewardWhereInput["status"];
  }
) {
  const {
    page,
    limit,
    search,
    status,
    rewardStatus
  } = filters;

  const where: Prisma.ReferralWhereInput = {
    referrerUserId: userId,

    ...(status ? { status } : {}),

    ...(rewardStatus
      ? {
          reward: {
            is: {
              status: rewardStatus,
            },
          },
        }
      : {}),

    ...(search
      ? {
          OR: [
            {
              referredUser: {
                fullName: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            },
            {
              referredUser: {
                userId: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            },
          ],
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([

    prisma.referral.findMany({
      where,

      orderBy: [
        { appliedAt: "desc" },
        { id: "desc" },
      ],

      skip: (page - 1) * limit,
      take: limit,

      include: {
        referredUser: {
          select: {
            userId: true,
            fullName: true,
            displayName: true,
            membershipTierCode: true,
          },
        },
        reward: true,
      },
    }),

    prisma.referral.count({ where }),

  ]);

  return { items, total };
}

  async getUserReferrals(userId: string) {
    return prisma.referral.findMany({
      where: {
        referrerUserId: userId,
      },
      include: {
        referredUser: {
          select: {
            userId: true,
            fullName: true,
            displayName: true,
            membershipTierCode: true,
          },
        },
        reward: true,
      },
      orderBy: {
        appliedAt: "desc",
      },
    });
  }

  async getUserRewards(userId: string) {
    return prisma.referralReward.findMany({
      where: {
        referrerUserId: userId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async getPendingReferrals() {
    return prisma.referral.findMany({
      where: {
        status: ReferralStatus.PENDING,
      },
      include: {
        referrer: {
          select: {
            userId: true,
            fullName: true,
          },
        },
        referredUser: {
          select: {
            userId: true,
            fullName: true,
          },
        },
      },
      orderBy: {
        appliedAt: "desc",
      },
    });
  }
}

export const referralRepository = new ReferralRepository();