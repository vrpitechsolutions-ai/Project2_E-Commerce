import { Request, Response } from "express";
import { prisma } from "../config/database.config";
import { AppError } from "../middlewares/error.middleware";
import { OrderService } from "../services/order.service";
import { convertBigInt } from "../utils/json.utils";
import { resolveDomainUserId } from "../utils/user-bridge.utils";

export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  buyProducts = async (req: Request, res: Response) => {
    try {
      const user = req.currentUser;

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const orderUserId = await resolveDomainUserId(prisma, "orders", user);
      const order = await this.orderService.buyProducts(
        orderUserId,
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

  ottCheckout = async (req: Request, res: Response) => {
    try {
      const user = req.currentUser;
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const orderUserId = await resolveDomainUserId(prisma, "orders", user);
      const result = await this.orderService.checkoutOttSubscription(
        orderUserId,
        user.userId,
        req.body
      );

      return res.status(201).json({
        success: true,
        message: result.message,
        data: convertBigInt(result),
      });
    } catch (error) {
      if (error instanceof AppError) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
      }
      return res.status(500).json({
        success: false,
        message: "Unable to complete subscription order",
      });
    }
  };

  getMyOrders = async (req: Request, res: Response) => {
    try {
      const user = req.currentUser;

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const orderUserId = await resolveDomainUserId(prisma, "orders", user);
      const orders = await this.orderService.getMyOrders(orderUserId);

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
      const user = req.currentUser;

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const orderUserId = await resolveDomainUserId(prisma, "orders", user);
      const order = await this.orderService.getMyOrder(
        Number(req.params.id),
        orderUserId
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
