import { Router } from "express";
import { prisma } from "../config/database.config";
import { requireAuth } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validation.middleware";
import { OrderRepository } from "../repositories/order.repository";
import { OrderService } from "../services/order.service";
import { OrderController } from "../controllers/order.controller";
import { ottCheckoutSchema } from "../validators/order.validator";

const router = Router();

const repository = new OrderRepository(prisma);
const service = new OrderService(repository);
const controller = new OrderController(service);

router.use(requireAuth);

router.post("/buy", controller.buyProducts);
router.post(
  "/ott-checkout",
  validateBody(ottCheckoutSchema),
  controller.ottCheckout
);
router.get("/", controller.getMyOrders);
router.get("/:id", controller.getMyOrder);

export default router;
