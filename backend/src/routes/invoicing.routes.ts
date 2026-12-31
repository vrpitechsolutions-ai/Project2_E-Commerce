
import { Router } from "express";
import type { PrismaClient } from "@prisma/client";
import type { RequestHandler } from "express";

import { InvoicingRepository } from "../repositories/invoicing.repository";
import { InvoicingService } from "../services/invoicing.service";
import { InvoicingController } from "../controllers/invoicing.controller";
import { serviceUserMiddleware } from "../middlewares/service.middleware";

export function createInvoicingRoutes(
  prisma: PrismaClient,
  authenticate: RequestHandler
) {
  const router = Router();

  const repository = new InvoicingRepository(prisma);
  const service = new InvoicingService(repository);
  const controller = new InvoicingController(service);

  // Authentication and service-user authorization
  router.use(authenticate);
  router.use(serviceUserMiddleware);

  // Existing invoicing APIs
  router.get("/", controller.getOverview);
  router.get("/cards", controller.getCards);
  router.get("/bank-accounts", controller.getBankAccounts);
  router.get("/cart", controller.getCart);
  router.get("/transactions", controller.getRecentTransactions);

  // Subscriber APIs
  router.get("/subscriber-details", controller.getSubscriberDetails);
  router.post("/subscriber-details", controller.createSubscriberLine);

  // Telecom APIs
  router.get("/operators", controller.getTelecomOperators);
  router.get("/plans", controller.getRechargePlans);
  router.get("/registered-privileges", controller.getRegisteredPrivileges);

  // Checkout APIs
  router.post("/checkout-preview", controller.checkoutPreview);

  // Razorpay payment APIs
  router.post("/payment/order", controller.createPaymentOrder);
  router.post("/payment/verify", controller.verifyPayment);

  // Recharge APIs
  router.post("/recharge", controller.processRecharge);
  router.get("/recharge-history", controller.getRechargeHistory);

  return router;
}
