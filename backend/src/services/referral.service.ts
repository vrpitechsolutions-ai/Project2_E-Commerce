import { Prisma } from "@prisma/client";
import type { ReferralHistoryQuery } from
  "../validators/referral.validator";

import { prisma } from "../config/database.config";
import { settings } from "../config/env.config";

import { referralRepository } from
  "../repositories/referral.repository";

import {
  ReferralStatus,
  ReferralRewardStatus,
} from "../enums/referral.enum";

import {
  generateReferralCode,
  normalizeReferralCode,
} from "../utils/referral-code.utils";

import {
  AppError,
  ConflictError,
} from "../middlewares/error.middleware";


export class ReferralService {

  // Generate or retrieve a user's referral code
  async getReferralCode(userId: string) {

    const user =
      await referralRepository.findUserById(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (user.referralCode) {
      return user.referralCode;
    }

    for (let attempt = 0; attempt < 5; attempt++) {

      const code = generateReferralCode();

      try {
        await referralRepository.updateReferralCode(
          userId,
          code
        );

        const updatedUser =
          await referralRepository.findUserById(userId);

        if (updatedUser?.referralCode) {
          return updatedUser.referralCode;
        }

      } catch (error) {

        if (
          error instanceof
            Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002"
        ) {
          continue;
        }

        throw error;
      }
    }

    throw new AppError(
      "Unable to generate referral code",
      500
    );
  }


  // Generate referral link
  async getReferralLink(userId: string) {

    const referralCode =
      await this.getReferralCode(userId);

    const url = new URL(settings.REFERRAL_BASE_URL);

    url.searchParams.set("ref", referralCode);

    return {
      referralCode,
      referralLink: url.toString(),
    };
  }


  // Apply a referral code
  async applyReferral(
    userId: string,
    referralCode: string
  ) {

    const normalizedCode =
      normalizeReferralCode(referralCode);

    const referrer =
      await referralRepository.findUserByReferralCode(
        normalizedCode
      );

    if (!referrer || !referrer.isActive) {
      throw new AppError("Invalid referral code", 400);
    }

    if (referrer.userId === userId) {
      throw new AppError(
        "You cannot use your own referral code",
        400
      );
    }

    const existingReferral =
      await referralRepository.findExistingReferral(
        userId
      );

    if (existingReferral) {
      throw new ConflictError(
        "A referral code has already been applied"
      );
    }

    try {

      return await referralRepository.createReferral(
        referrer.userId,
        userId,
        normalizedCode
      );

    } catch (error) {

      if (
        error instanceof
          Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictError(
          "A referral code has already been applied"
        );
      }

      throw error;
    }
  }


  // Retrieve referral history
  async getMyReferrals(
  userId: string,
  filters: ReferralHistoryQuery
) {
  const { items, total } =
    await referralRepository.listUserReferrals(
      userId,
      filters
    );

  return {
    items: items.map((referral) => ({
      ...referral,

      reward: referral.reward
        ? {
            ...referral.reward,
            amountPaise:
              referral.reward.amountPaise.toString(),
          }
        : null,
    })),

    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit),
    },
  };
}


  // Retrieve reward history
  async getMyRewards(userId: string) {

    const rewards =
      await referralRepository.getUserRewards(userId);

    return rewards.map((reward) => ({
      ...reward,
      amountPaise: reward.amountPaise.toString(),
    }));
  }


  // Admin: Retrieve pending referrals
  async getPendingReferrals() {

    return referralRepository.getPendingReferrals();
  }


  // Admin: Approve referral
  async approveReferral(
    referralId: string,
    adminUserId: string
  ) {

    return prisma.$transaction(async (tx) => {

      const referral = await tx.referral.findUnique({
        where: { id: referralId },
      });

      if (!referral) {
        throw new AppError("Referral not found", 404);
      }

      const result = await tx.referral.updateMany({
        where: {
          id: referralId,
          status: ReferralStatus.PENDING,
        },
        data: {
          status: ReferralStatus.APPROVED,
          reviewedAt: new Date(),
          reviewedByUserId: adminUserId,
        },
      });

      if (result.count === 0) {
        throw new ConflictError(
          "Referral has already been reviewed"
        );
      }

      const reward = await tx.referralReward.create({
        data: {
          referralId,
          referrerUserId: referral.referrerUserId,
          amountPaise: BigInt(
            settings.REFERRAL_REWARD_AMOUNT_PAISE
          ),
          status: ReferralRewardStatus.PENDING,
        },
      });

      return {
        message: "Referral approved successfully",
        referralId,
        status: ReferralStatus.APPROVED,
        reward: {
          ...reward,
          amountPaise: reward.amountPaise.toString(),
        },
      };
    });
  }


  // Admin: Reject referral
  async rejectReferral(
    referralId: string,
    adminUserId: string,
    reason: string
  ) {

    const referral =
      await referralRepository.findReferralById(
        referralId
      );

    if (!referral) {
      throw new AppError("Referral not found", 404);
    }

    const result = await prisma.referral.updateMany({
      where: {
        id: referralId,
        status: ReferralStatus.PENDING,
      },
      data: {
        status: ReferralStatus.REJECTED,
        rejectionReason: reason,
        reviewedAt: new Date(),
        reviewedByUserId: adminUserId,
      },
    });

    if (result.count === 0) {
      throw new ConflictError(
        "Referral has already been reviewed"
      );
    }

    return {
      message: "Referral rejected successfully",
      referralId,
      status: ReferralStatus.REJECTED,
    };
  }


  // Referral dashboard statistics
  async getDashboard(userId: string) {

    const referralDetails =
      await this.getReferralLink(userId);

    const [referrals, rewards] = await Promise.all([
      referralRepository.getUserReferrals(userId),
      referralRepository.getUserRewards(userId),
    ]);

    const approved = referrals.filter(
      (referral) =>
        referral.status === ReferralStatus.APPROVED
    ).length;

    const pending = referrals.filter(
      (referral) =>
        referral.status === ReferralStatus.PENDING
    ).length;

    const rejected = referrals.filter(
      (referral) =>
        referral.status === ReferralStatus.REJECTED
    ).length;

    const totalRewards = rewards
      .filter(
        (reward) =>
          reward.status === ReferralRewardStatus.CREDITED
      )
      .reduce(
        (total, reward) => total + reward.amountPaise,
        0n
      );

    const pendingRewards = rewards
      .filter(
        (reward) =>
          reward.status === ReferralRewardStatus.PENDING
      )
      .reduce(
        (total, reward) => total + reward.amountPaise,
        0n
      );

    const milestoneTarget =
      settings.REFERRAL_MILESTONE_TARGET;

    const progressPercentage = Math.min(
      100,
      Math.round((approved / milestoneTarget) * 100)
    );

    return {
      ...referralDetails,

      totalReferrals: referrals.length,
      successfulReferrals: approved,
      pendingApplications: pending,
      rejectedReferrals: rejected,

      totalRewardsPaise: totalRewards.toString(),
      pendingRewardsPaise: pendingRewards.toString(),

      milestone: {
        target: milestoneTarget,
        achieved: approved,
        remaining: Math.max(
          0,
          milestoneTarget - approved
        ),
        progressPercentage,
      },
    };
  }
}

export const referralService = new ReferralService();