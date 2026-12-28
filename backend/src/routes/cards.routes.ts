import { Router } from "express";
import * as cardsController from "../controllers/cards.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { asyncHandler } from "../middlewares/error.middleware";
import { validateBody } from "../middlewares/validation.middleware";
import {
  addCartItemSchema,
  createApplicationSchema,
  preCheckSchema,
  updateCartItemSchema,
} from "../validators/cards.validator";

const cardsRoutes = Router();

// Public catalog endpoints
cardsRoutes.get("/", asyncHandler(cardsController.listCards));

// Protected user endpoints (declared BEFORE /:id so Express matches literal paths first)
cardsRoutes.get("/issued", requireAuth, asyncHandler(cardsController.listIssuedCards));
cardsRoutes.get("/applications", requireAuth, asyncHandler(cardsController.listApplications));
cardsRoutes.post(
  "/pre-check",
  requireAuth,
  validateBody(preCheckSchema),
  asyncHandler(cardsController.preCheck)
);
cardsRoutes.post(
  "/applications",
  requireAuth,
  validateBody(createApplicationSchema),
  asyncHandler(cardsController.applyForCard)
);

cardsRoutes.get("/:id", asyncHandler(cardsController.getCardById));

const cartRoutes = Router();
cartRoutes.use(requireAuth);
cartRoutes.get("/", asyncHandler(cardsController.getCart));
cartRoutes.post("/items", validateBody(addCartItemSchema), asyncHandler(cardsController.addCartItem));
cartRoutes.patch(
  "/items/:id",
  validateBody(updateCartItemSchema),
  asyncHandler(cardsController.updateCartItem)
);
cartRoutes.delete("/items/:id", asyncHandler(cardsController.removeCartItem));

export { cardsRoutes, cartRoutes };
