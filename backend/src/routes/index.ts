
import { Router } from "express";

import { prisma } from "../config/database.config";

import { authRoutes } from "./auth.routes";
import { dashboardRoutes } from "./dashboard.routes";
import bankAccountRoutes from "./bankAccount.routes";
import { createServiceRoutes } from "./service.routes";
import { createInvoicingRoutes } from "./invoicing.routes";

import { requireAuth } from "../middlewares/auth.middleware";
import orderItemRoutes from "./order-item.routes";
import orderRoutes from "./order.routes";
import productRoutes from "./product.routes";
import referralRoutes from "./referral.routes";

import { supportRoutes } from "./support.routes";

const v1Router = Router();

// Authentication and dashboard
v1Router.use("/auth", authRoutes);
v1Router.use("/dashboard", dashboardRoutes);
v1Router.use("/bank-accounts", bankAccountRoutes);

// Products and orders
v1Router.use("/products", productRoutes);
v1Router.use("/orders", orderRoutes);
v1Router.use("/order-items", orderItemRoutes);

// Referrals and support
v1Router.use("/referrals", referralRoutes);
v1Router.use("/support", supportRoutes);

// Service routes
v1Router.use(
  "/services",
  createServiceRoutes(prisma, requireAuth)
);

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
