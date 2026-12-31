import type { Request, Response } from "express";
import { prisma } from "../config/database.config";
import { AppError } from "../middlewares/error.middleware";
import { OttService } from "../services/ott.service";
import { resolveDomainUserId } from "../utils/user-bridge.utils";
import { ottCatalogQuerySchema } from "../validators/ott.validator";

export class OttController {
  constructor(private readonly service: OttService) {}

  getCatalog = async (req: Request, res: Response) => {
    const parsed = ottCatalogQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(422).json({
        success: false,
        detail: parsed.error.issues.map((issue) => ({
          loc: ["query", ...issue.path],
          msg: issue.message,
          type: issue.code,
        })),
      });
      return;
    }

    const catalog = await this.service.getCatalog(parsed.data);
    res.status(200).json({
      success: true,
      data: catalog,
    });
  };

  getSummary = async (req: Request, res: Response) => {
    if (!req.currentUser) {
      throw new AppError("Authentication required.", 401);
    }

    const domainUserId = await resolveDomainUserId(
      prisma,
      "subscriptions",
      req.currentUser
    );
    const summary = await this.service.getSummary(req.currentUser, domainUserId);
    res.status(200).json({
      success: true,
      data: summary,
    });
  };

  getSubscriptions = async (req: Request, res: Response) => {
    if (!req.currentUser) {
      throw new AppError("Authentication required.", 401);
    }

    const domainUserId = await resolveDomainUserId(
      prisma,
      "subscriptions",
      req.currentUser
    );
    const subscriptions = await this.service.getSubscriptions(domainUserId);
    res.status(200).json({
      success: true,
      data: subscriptions,
    });
  };

  toggleAutoRenew = async (req: Request, res: Response) => {
    if (!req.currentUser) {
      throw new AppError("Authentication required.", 401);
    }

    const domainUserId = await resolveDomainUserId(
      prisma,
      "subscriptions",
      req.currentUser
    );
    const updated = await this.service.toggleAutoRenew(
      Number(req.params.id),
      domainUserId,
      Boolean(req.body?.auto_renew)
    );

    res.status(200).json({
      success: true,
      message: `Auto-renew ${updated.auto_renew ? "enabled" : "disabled"}.`,
      data: updated,
    });
  };

  validateCoupon = async (req: Request, res: Response) => {
    const result = await this.service.validateCoupon(req.body);
    res.status(200).json({
      success: true,
      data: result,
    });
  };

  requestBespokeSuite = async (req: Request, res: Response) => {
    if (!req.currentUser) {
      throw new AppError("Authentication required.", 401);
    }

    const result = await this.service.requestBespokeSuite(
      req.currentUser,
      req.body ?? {},
      req.ip
    );
    res.status(201).json({
      success: true,
      message: result.message,
      data: result,
    });
  };
}
