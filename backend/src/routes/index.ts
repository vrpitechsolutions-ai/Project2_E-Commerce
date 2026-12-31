import { Router } from "express";

import { prisma } from "../config/database.config";

import { authRoutes } from "./auth.routes";
import { dashboardRoutes } from "./dashboard.routes";
import flightRoutes from "./flight.routes";
import subscriptionRoutes from "./subscription.routes";
import bankAccountRoutes from "./bankAccount.routes";
import billRoutes from "./bill.routes";
import rechargeRoutes from "./recharge.routes";
import { createServiceRoutes } from "./service.routes";
import { createInvoicingRoutes } from "./invoicing.routes";

import { requireAuth } from "../middlewares/auth.middleware";
import cartRoutes from "./cart.routes";
import orderItemRoutes from "./order-item.routes";
import orderRoutes from "./order.routes";
import ottRoutes from "./ott.routes";
import productRoutes from "./product.routes";
import referralRoutes from "./referral.routes";
import { supportRoutes } from "./support.routes";
import giftCardRoutes from "./gift-card.routes";

const v1Router = Router();

// Existing routes
import treasuryRoutes from "./treasury.routes";
import { supportRoutes } from "./support.routes";
import createChatCallsRoutes from "./chat-calls.routes";
import { complianceRoutes, settingsRoutes } from "./settingsCompliance.routes";
import { cardsRoutes, cartRoutes } from "./cards.routes";
import { vaultRoutes } from "./vault.routes";

const v1Router = Router();

// Authentication and dashboard
v1Router.use("/auth", authRoutes);
v1Router.use("/dashboard", dashboardRoutes);
v1Router.use("/treasury", treasuryRoutes);
v1Router.use("/bank-accounts", bankAccountRoutes);

// Products and orders
v1Router.use("/flights", flightRoutes);
v1Router.use("/subscriptions", subscriptionRoutes);
v1Router.use("/bills/recharges", rechargeRoutes);
v1Router.use("/bills", billRoutes);
v1Router.use("/products", productRoutes);
v1Router.use("/ott", ottRoutes);
v1Router.use("/cart", cartRoutes);
v1Router.use("/orders", orderRoutes);
v1Router.use("/order-items", orderItemRoutes);

// Referrals and support
v1Router.use("/referrals", referralRoutes);
v1Router.use("/support", supportRoutes);
v1Router.use("/vault", vaultRoutes);
v1Router.use("/settings", settingsRoutes);
v1Router.use("/compliance", complianceRoutes);
v1Router.use("/cards", cardsRoutes);
v1Router.use("/cart", cartRoutes);

// Chat & Calls routes
v1Router.use(
  "/chat-calls",
  createChatCallsRoutes(prisma, requireAuth)
);

// Service routes
v1Router.use("/services", createServiceRoutes(prisma, requireAuth));

// Gift Card routes
v1Router.use("/gift-cards", giftCardRoutes);
v1Router.use(
  "/services",
  createServiceRoutes(prisma, requireAuth)
);
import { createProductRouter } from "./product.routes";

// Use the Prisma client already used by your backend.
v1Router.use("/products", createProductRouter(prisma));

// Invoicing routes
v1Router.use(
  "/invoicing",
  createInvoicingRoutes(prisma, requireAuth)
);

// Database health check
v1Router.get("/health", async (req, res) => {
  void req;

  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: "ok",
      database: "connected",
      message: "Backend and PostgreSQL database are healthy.",
    });
  } catch {
    res.status(503).json({
      status: "error",
      database: "disconnected",
      message: "PostgreSQL database connection failed.",
    });
  }
});

export { v1Router };
