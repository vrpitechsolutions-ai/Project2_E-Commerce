import type { Request, Response } from "express";
import { prisma } from "../config/database.config";
import { DashboardRepository } from "../repositories/dashboard.repository";
import { DashboardService } from "../services/dashboard.service";
import { dashboardQuerySchema } from "../validators/dashboard.validator";

const dashboardService = new DashboardService(new DashboardRepository(prisma));

export async function getDashboardSummary(req: Request, res: Response): Promise<void> {
  const parsed = dashboardQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(422).json({
      detail: parsed.error.issues.map((issue) => ({
        loc: ["query", ...issue.path],
        msg: issue.message,
        type: issue.code,
      })),
    });
    return;
  }

  const summary = await dashboardService.getSummary(req.currentUser!.userId, parsed.data);
  res.status(200).json(summary);
}
