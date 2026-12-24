import { Request, Response } from "express";
import { referralService } from "../services/referral.service";
import { AppError, UnauthorizedError,} from "../middlewares/error.middleware";
import { referralHistoryQuerySchema } from "../validators/referral.validator";

export class ReferralController {

  // Get authenticated user ID
  private getUserId(req: Request): string {
    if (!req.currentUser) {
      throw new UnauthorizedError("Authentication required");
    }

    return req.currentUser.userId;
  }

  // Get referral code and link
  getReferralCode = async (req: Request, res: Response) => {
    const userId = this.getUserId(req);

    const result =
      await referralService.getReferralLink(userId);

    return res.status(200).json(result);
  };

  // Apply referral code
  applyReferral = async (req: Request, res: Response) => {
    const userId = this.getUserId(req);
    const { referralCode } = req.body;

    const result = await referralService.applyReferral(
      userId,
      referralCode
    );

    return res.status(201).json({
      message: "Referral applied successfully",
      referral: result,
    });
  };

  // Get referral dashboard
  getDashboard = async (req: Request, res: Response) => {
    const userId = this.getUserId(req);

    const result =
      await referralService.getDashboard(userId);

    return res.status(200).json(result);
  };

  // Get referral history
  getMyReferrals = async (
  req: Request,
  res: Response
) => {
  const userId = this.getUserId(req);

  const query = referralHistoryQuerySchema.safeParse(
    req.query
  );

  if (!query.success) {
    throw new AppError(
      "Invalid referral history filters or pagination.",
      422
    );
  }

  const result = await referralService.getMyReferrals(
    userId,
    query.data
  );

  return res.status(200).json(result);
};

  // Get reward history
  getMyRewards = async (req: Request, res: Response) => {
    const userId = this.getUserId(req);

    const result =
      await referralService.getMyRewards(userId);

    return res.status(200).json(result);
  };

  // Admin: Get pending referrals
  getPendingReferrals = async (
    req: Request,
    res: Response
  ) => {
    const result =
      await referralService.getPendingReferrals();

    return res.status(200).json(result);
  };

  // Admin: Approve referral
  approveReferral = async (req: Request, res: Response) => {
    const adminUserId = this.getUserId(req);
    const { referralId } = req.params;

    const result = await referralService.approveReferral(
      referralId,
      adminUserId
    );

    return res.status(200).json(result);
  };

  // Admin: Reject referral
  rejectReferral = async (req: Request, res: Response) => {
    const adminUserId = this.getUserId(req);
    const { referralId } = req.params;
    const { reason } = req.body;

    const result = await referralService.rejectReferral(
      referralId,
      adminUserId,
      reason
    );

    return res.status(200).json(result);
  };
}

export const referralController = new ReferralController();