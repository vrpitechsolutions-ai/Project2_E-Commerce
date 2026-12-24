
import { Router } from "express";

import { prisma } from "../config/database.config";

import { authRoutes } from "./auth.routes";
import bankAccountRoutes from "./bankAccount.routes";
import { dashboardRoutes } from "./dashboard.routes";
import { createServiceRoutes } from "./service.routes";

import { requireAuth } from "../middlewares/auth.middleware";

const v1Router = Router();

v1Router.use("/auth", authRoutes);
v1Router.use("/bank-accounts", bankAccountRoutes);
v1Router.use("/dashboard", dashboardRoutes);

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
