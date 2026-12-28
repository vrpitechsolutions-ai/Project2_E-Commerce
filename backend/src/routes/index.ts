
import { Router } from "express";

import { prisma } from "../config/database.config";

import { authRoutes } from "./auth.routes";
import { dashboardRoutes } from "./dashboard.routes";
import bankAccountRoutes from "./bankAccount.routes";
import { createServiceRoutes } from "./service.routes";

import { requireAuth } from "../middlewares/auth.middleware";
import cartRoutes from "./cart.routes";
import orderItemRoutes from "./order-item.routes";
import orderRoutes from "./order.routes";
import ottRoutes from "./ott.routes";
import productRoutes from "./product.routes";
import referralRoutes from "./referral.routes";

import { supportRoutes } from "./support.routes";

const v1Router = Router();

v1Router.use("/auth", authRoutes);
v1Router.use("/dashboard", dashboardRoutes);
v1Router.use("/bank-accounts", bankAccountRoutes);
v1Router.use("/products", productRoutes);
v1Router.use("/ott", ottRoutes);
v1Router.use("/cart", cartRoutes);
v1Router.use("/orders", orderRoutes);
v1Router.use("/order-items", orderItemRoutes);
v1Router.use("/referrals", referralRoutes);

v1Router.use("/support", supportRoutes);

// Service routes
v1Router.use(
  "/services",
  createServiceRoutes(prisma, requireAuth)
);
import { createProductRouter } from "./product.routes";

// Use the Prisma client already used by your backend.
v1Router.use("/products", createProductRouter(prisma));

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
