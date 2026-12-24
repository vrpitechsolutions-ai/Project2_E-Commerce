import { Router } from "express";
import { getDashboardSummary } from "../controllers/dashboard.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { asyncHandler } from "../middlewares/error.middleware";

const dashboardRoutes = Router();

dashboardRoutes.get("/", requireAuth, asyncHandler(getDashboardSummary));

export { dashboardRoutes };
