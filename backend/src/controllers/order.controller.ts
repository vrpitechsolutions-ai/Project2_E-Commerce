import { Request, Response } from "express";
import { OrderService } from "../services/order.service";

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

export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  buyProducts = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const order = await this.orderService.buyProducts(
        userId,
        req.body?.items
      );

      return res.status(201).json({
        success: true,
        message: "Order created successfully. Payment is pending.",
        data: convertBigInt(order),
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message:
          error instanceof Error ? error.message : "Unable to create order",
      });
    }
  };

  getMyOrders = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const orders = await this.orderService.getMyOrders(userId);

      return res.status(200).json({
        success: true,
        data: convertBigInt(orders),
      });
    } catch {
      return res.status(500).json({
        success: false,
        message: "Unable to fetch orders",
      });
    }
  };

  getMyOrder = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const order = await this.orderService.getMyOrder(
        Number(req.params.id),
        userId
      );

      return res.status(200).json({
        success: true,
        data: convertBigInt(order),
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to fetch order";

      return res.status(message === "Order not found" ? 404 : 400).json({
        success: false,
        message,
      });
    }
  };
}