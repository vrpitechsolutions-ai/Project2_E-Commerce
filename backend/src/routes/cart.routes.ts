import { Router } from "express";
import { prisma } from "../config/database.config";
import { CartController } from "../controllers/cart.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { asyncHandler } from "../middlewares/error.middleware";
import { validateBody } from "../middlewares/validation.middleware";
import { CartRepository } from "../repositories/cart.repository";
import { CartService } from "../services/cart.service";
import {
  addCartItemSchema,
  cartQuoteSchema,
  updateCartItemSchema,
} from "../validators/cart.validator";

const router = Router();

const repository = new CartRepository(prisma);
const service = new CartService(repository);
const controller = new CartController(service);

router.use(requireAuth);

router.get("/", asyncHandler(controller.getCart));
router.post("/", validateBody(addCartItemSchema), asyncHandler(controller.addItem));
router.post(
  "/quote",
  validateBody(cartQuoteSchema),
  asyncHandler(controller.calculateQuote)
);
router.patch(
  "/:id",
  validateBody(updateCartItemSchema),
  asyncHandler(controller.updateItem)
);
router.delete("/:id", asyncHandler(controller.removeItem));
router.delete("/", asyncHandler(controller.clearCart));

export default router;
