import { Router } from "express";
import { prisma } from "../config/database.config";
import { OttController } from "../controllers/ott.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { asyncHandler } from "../middlewares/error.middleware";
import { validateBody } from "../middlewares/validation.middleware";
import { OttRepository } from "../repositories/ott.repository";
import { OttService } from "../services/ott.service";
import {
  bespokeRequestSchema,
  toggleAutoRenewSchema,
  validateCouponSchema,
} from "../validators/ott.validator";

const router = Router();

const repository = new OttRepository(prisma);
const service = new OttService(repository);
const controller = new OttController(service);

// Public catalog endpoint (powers Hero, Cycles, Filter Tabs, Plan Cards, Bundle Cards, Add-ons, Featured Coupon)
router.get("/catalog", asyncHandler(controller.getCatalog));

// Authenticated endpoints
router.get("/summary", requireAuth, asyncHandler(controller.getSummary));
router.get("/subscriptions", requireAuth, asyncHandler(controller.getSubscriptions));
router.patch(
  "/subscriptions/:id/auto-renew",
  requireAuth,
  validateBody(toggleAutoRenewSchema),
  asyncHandler(controller.toggleAutoRenew)
);
router.post(
  "/coupons/validate",
  requireAuth,
  validateBody(validateCouponSchema),
  asyncHandler(controller.validateCoupon)
);
router.post(
  "/bespoke-request",
  requireAuth,
  validateBody(bespokeRequestSchema),
  asyncHandler(controller.requestBespokeSuite)
);

export default router;
