import { Router } from "express";
import controller from "../controllers/gift-card.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { asyncHandler } from "../middlewares/error.middleware";
import { validateBody } from "../middlewares/validation.middleware";
import {
  purchaseSchema,
  redemptionSchema,
} from "../validators/gift-card.validator";
 
const router = Router();
 
// Public catalogue
router.get("/brands", asyncHandler(controller.getBrands));
router.get("/categories", asyncHandler(controller.getCategories));
router.get("/products", asyncHandler(controller.getProducts));
router.get("/products/:id", asyncHandler(controller.getProductById));
router.get(
  "/products/:productId/denominations",
  asyncHandler(controller.getDenominations),
);
 
// Authenticated customer APIs
router.post(
  "/purchases",
  requireAuth,
  validateBody(purchaseSchema),
  asyncHandler(controller.createPurchase),
);
 
router.get("/my-purchases", requireAuth, asyncHandler(controller.getMyPurchases));
router.get("/my-vouchers", requireAuth, asyncHandler(controller.getMyVouchers));
router.get(
  "/portfolio-summary",
  requireAuth,
  asyncHandler(controller.getPortfolioSummary),
);
 
router.post(
  "/redeem",
  requireAuth,
  validateBody(redemptionSchema),
  asyncHandler(controller.redeemVoucher),
);
 
export default router;
 