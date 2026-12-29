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

import { requireAuth } from "../middlewares/auth.middleware";
import orderItemRoutes from "./order-item.routes";
import orderRoutes from "./order.routes";
import productRoutes from "./product.routes";
import referralRoutes from "./referral.routes";

import { supportRoutes } from "./support.routes";

const v1Router = Router();

v1Router.use("/auth", authRoutes);
v1Router.use("/dashboard", dashboardRoutes);
v1Router.use("/bank-accounts", bankAccountRoutes);
v1Router.use("/flights", flightRoutes);
v1Router.use("/subscriptions", subscriptionRoutes);
v1Router.use("/bills/recharges", rechargeRoutes);
v1Router.use("/bills", billRoutes);
v1Router.use("/products", productRoutes);
v1Router.use("/orders", orderRoutes);
v1Router.use("/order-items", orderItemRoutes);
v1Router.use("/referrals", referralRoutes);

v1Router.use("/support", supportRoutes);

// Service routes
v1Router.use(
  "/services",
  createServiceRoutes(prisma, requireAuth)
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