import { Router } from "express";

import { referralController } from
  "../controllers/referral.controller";

import {
  requireAuth,
  requireAdmin,
} from "../middlewares/auth.middleware";

import { asyncHandler } from
  "../middlewares/error.middleware";

import { validateBody } from
  "../middlewares/validation.middleware";

import {
  applyReferralSchema,
  rejectReferralSchema,
} from "../validators/referral.validator";

const referralRoutes = Router();

// All referral endpoints require authentication
referralRoutes.use(requireAuth);

// User routes

referralRoutes.get(
  "/code",
  asyncHandler(referralController.getReferralCode)
);

referralRoutes.post(
  "/apply",
  validateBody(applyReferralSchema),
  asyncHandler(referralController.applyReferral)
);

referralRoutes.get(
  "/dashboard",
  asyncHandler(referralController.getDashboard)
);

referralRoutes.get(
  "/history",
  asyncHandler(referralController.getMyReferrals)
);

referralRoutes.get(
  "/rewards",
  asyncHandler(referralController.getMyRewards)
);

// Admin routes

referralRoutes.get(
  "/admin/pending",
  requireAdmin,
  asyncHandler(referralController.getPendingReferrals)
);

referralRoutes.patch(
  "/admin/:referralId/approve",
  requireAdmin,
  asyncHandler(referralController.approveReferral)
);

referralRoutes.patch(
  "/admin/:referralId/reject",
  requireAdmin,
  validateBody(rejectReferralSchema),
  asyncHandler(referralController.rejectReferral)
);

export default referralRoutes;