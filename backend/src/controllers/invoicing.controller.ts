
import type { Request, Response } from "express";
import { InvoicingService } from "../services/invoicing.service";
import {
  checkoutPreviewSchema,
  rechargeSchema,
  createSubscriberLineSchema,
  createPaymentOrderSchema,
  verifyPaymentSchema,
} from "../validators/invoicing.validator";

export class InvoicingController {
  constructor(private readonly service: InvoicingService) {}

  getOverview = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const data = await this.service.getOverview(userId);

      return res.status(200).json({
        success: true,
        message: "Invoicing overview retrieved successfully",
        data,
      });
    } catch (error) {
      console.error("Invoicing overview error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to retrieve invoicing overview",
      });
    }
  };

  getCards = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const data = await this.service.getCards(userId);

      return res.status(200).json({
        success: true,
        message: "Payment cards retrieved successfully",
        data,
      });
    } catch (error) {
      console.error("Get cards error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to retrieve payment cards",
      });
    }
  };

  getBankAccounts = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const data = await this.service.getBankAccounts(userId);

      return res.status(200).json({
        success: true,
        message: "Bank accounts retrieved successfully",
        data,
      });
    } catch (error) {
      console.error("Get bank accounts error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to retrieve bank accounts",
      });
    }
  };

  getCart = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const data = await this.service.getCart(userId);

      return res.status(200).json({
        success: true,
        message: "Cart retrieved successfully",
        data,
      });
    } catch (error) {
      console.error("Get cart error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to retrieve cart",
      });
    }
  };

  getRecentTransactions = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const data = await this.service.getRecentTransactions(userId);

      return res.status(200).json({
        success: true,
        message: "Recent transactions retrieved successfully",
        data,
      });
    } catch (error) {
      console.error("Get transactions error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to retrieve transactions",
      });
    }
  };

  getSubscriberDetails = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const data = await this.service.getSubscriberDetails(userId);

      return res.status(200).json({
        success: true,
        message: "Subscriber details retrieved successfully",
        data,
      });
    } catch (error) {
      console.error("Subscriber details error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to retrieve subscriber details",
      });
    }
  };

  createSubscriberLine = async (req: Request, res: Response) => {
    const userId = req.currentUser?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const validation = createSubscriberLineSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscriber line details",
        errors: validation.error.flatten(),
      });
    }

    try {
      const data = await this.service.createSubscriberLine(
        userId,
        validation.data
      );

      return res.status(201).json({
        success: true,
        message: "Subscriber line registered successfully",
        data,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to register subscriber line";

      const status = message.includes("already registered") ? 409 : 400;

      console.error("Create subscriber line error:", error);

      return res.status(status).json({
        success: false,
        message,
      });
    }
  };

  getTelecomOperators = async (_req: Request, res: Response) => {
    try {
      const data = await this.service.getTelecomOperators();

      return res.status(200).json({
        success: true,
        message: "Telecom operators retrieved successfully",
        data,
      });
    } catch (error) {
      console.error("Telecom operators error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to retrieve telecom operators",
      });
    }
  };

  getRechargePlans = async (req: Request, res: Response) => {
    try {
      const rawOperatorId = req.query.operatorId;
      let operatorId: number | undefined;

      if (rawOperatorId !== undefined) {
        operatorId = Number(rawOperatorId);

        if (!Number.isInteger(operatorId) || operatorId <= 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid operatorId",
          });
        }
      }

      const data = await this.service.getRechargePlans(operatorId);

      const serializedData = data.map((plan) => ({
        ...plan,
        pricePaise: Number(plan.pricePaise),
      }));

      return res.status(200).json({
        success: true,
        message: "Recharge plans retrieved successfully",
        data: serializedData,
      });
    } catch (error) {
      console.error("Recharge plans error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to retrieve recharge plans",
      });
    }
  };

  getRegisteredPrivileges = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const data = await this.service.getRegisteredPrivileges(userId);

      return res.status(200).json({
        success: true,
        message: "Registered privileges retrieved successfully",
        data,
      });
    } catch (error) {
      console.error("Registered privileges error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to retrieve registered privileges",
      });
    }
  };

  checkoutPreview = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const validation = checkoutPreviewSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid checkout details",
          errors: validation.error.flatten(),
        });
      }

      const data = await this.service.checkoutPreview(userId, validation.data);

      return res.status(200).json({
        success: true,
        message: "Checkout preview retrieved successfully",
        data,
      });
    } catch (error) {
      console.error("Checkout preview error:", error);

      return res.status(400).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to generate checkout preview",
      });
    }
  };

  // Create Razorpay payment order.
  createPaymentOrder = async (req: Request, res: Response) => {
    const userId = req.currentUser?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const validation = createPaymentOrderSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment order details",
        errors: validation.error.flatten(),
      });
    }

    try {
      const data = await this.service.createPaymentOrder(
        userId,
        validation.data
      );

      return res.status(201).json({
        success: true,
        message: "Payment order created successfully",
        data,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to create payment order";

      console.error("Create payment order error:", error);

      return res.status(400).json({
        success: false,
        message,
      });
    }
  };

  // Verify Razorpay payment.
  verifyPayment = async (req: Request, res: Response) => {
    const userId = req.currentUser?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const validation = verifyPaymentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment verification details",
        errors: validation.error.flatten(),
      });
    }

    try {
      const data = await this.service.verifyPayment(
        userId,
        validation.data
      );

      return res.status(200).json({
        success: true,
        message: "Payment verified successfully",
        data,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to verify payment";

      console.error("Payment verification error:", error);

      return res.status(400).json({
        success: false,
        message,
      });
    }
  };

  processRecharge = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const validation = rechargeSchema.safeParse(req.body);

      if (!validation.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid recharge details",
          errors: validation.error.flatten(),
        });
      }

      const data = await this.service.processRecharge(userId, validation.data);

      return res.status(200).json({
        success: true,
        message: "Recharge processed successfully",
        data,
      });
    } catch (error) {
      console.error("Recharge processing error:", error);

      return res.status(409).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Recharge processing is unavailable",
      });
    }
  };

  // 16. Recharge History
  getRechargeHistory = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const data = await this.service.getRechargeHistory(userId);

      return res.status(200).json({
        success: true,
        message: "Recharge history retrieved successfully",
        data,
      });
    } catch (error) {
      console.error("Recharge history error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to retrieve recharge history",
        ...(process.env.NODE_ENV !== "production" && {
          error: error instanceof Error ? error.message : String(error),
        }),
      });
    }
  };
}
