import { Request, Response } from "express";
import { prisma } from "../config/database.config";
import { OrderItemService } from "../services/order-item.service";
import { convertBigInt } from "../utils/json.utils";
import { resolveDomainUserId } from "../utils/user-bridge.utils";

export class OrderItemController {
  constructor(private readonly orderItemService: OrderItemService) {}

  getOrderItems = async (req: Request, res: Response) => {
    try {
      const user = req.currentUser;
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const orderUserId = await resolveDomainUserId(prisma, "orders", user);
      const orderId = Number(req.params.orderId);
      const items = await this.orderItemService.getItemsByOrderId(orderId, orderUserId);

      return res.status(200).json({
        success: true,
        data: convertBigInt(items),
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to fetch order items";
      return res.status(message === "Order not found" ? 404 : 400).json({
        success: false,
        message,
      });
    }
  };

  getOrderItemById = async (req: Request, res: Response) => {
    try {
      const user = req.currentUser;
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const orderUserId = await resolveDomainUserId(prisma, "orders", user);
      const item = await this.orderItemService.getItemById(
        Number(req.params.itemId),
        orderUserId
      );

      return res.status(200).json({
        success: true,
        data: convertBigInt(item),
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to fetch item";

      return res.status(message === "Order item not found" ? 404 : 400).json({
        success: false,
        message,
      });
    }
  };
}
