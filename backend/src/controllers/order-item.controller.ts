import { Request, Response } from "express";
import { OrderItemService } from "../services/order-item.service";

const convertBigInt = (data: unknown): unknown => {
  if (typeof data === "bigint") {
    return data.toString();
  }
  if (Array.isArray(data)) {
    return data.map(convertBigInt);
  }
  if (data !== null && typeof data === "object" && !(data instanceof Date)) {
    return Object.fromEntries(
      Object.entries(data).map(([key, value]) => [key, convertBigInt(value)])
    );
  }
  return data;
};

export class OrderItemController {
  constructor(private readonly orderItemService: OrderItemService) {}

  getOrderItems = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const orderId = Number(req.params.orderId);
      const items = await this.orderItemService.getItemsByOrderId(orderId, userId);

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
      const userId = req.currentUser?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const item = await this.orderItemService.getItemById(
        Number(req.params.itemId),
        userId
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
