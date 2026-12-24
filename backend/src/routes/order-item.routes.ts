import { Router } from "express";
import { prisma } from "../config/database.config";
import { requireAuth } from "../middlewares/auth.middleware";
import { OrderItemRepository } from "../repositories/order-item.repository";
import { OrderItemService } from "../services/order-item.service";
import { OrderItemController } from "../controllers/order-item.controller";

const router = Router();

const repository = new OrderItemRepository(prisma);
const service = new OrderItemService(repository);
const controller = new OrderItemController(service);

router.use(requireAuth);

router.get("/order/:orderId", controller.getOrderItems);
router.get("/:itemId", controller.getOrderItemById);

export default router;