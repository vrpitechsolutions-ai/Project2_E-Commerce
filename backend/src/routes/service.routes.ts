
import { Router } from "express";
import type { PrismaClient } from "@prisma/client";
import type { RequestHandler } from "express";

import { ServiceRepository } from "../repositories/service.repository";
import { ServiceService } from "../services/service.service";
import { ServiceController } from "../controllers/service.controller";
import { serviceUserMiddleware } from "../middlewares/service.middleware";

export function createServiceRoutes(
  prisma: PrismaClient,
  authenticate: RequestHandler
) {
  const router = Router();

  const repository = new ServiceRepository(prisma);
  const service = new ServiceService(repository);
  const controller = new ServiceController(service);

  router.use(authenticate);
  router.use(serviceUserMiddleware);

  router.get("/profile", controller.getProfile);
  router.put("/profile", controller.updateProfile);

  router.get("/credentials", controller.getCredentials);
  router.put("/credentials", controller.updateCredentials);

  router.get("/membership", controller.getMembership);

  router.get("/security", controller.getSecurity);
  router.delete(
    "/security/sessions/:sessionId",
    controller.revokeSession
  );

  return router;
}
