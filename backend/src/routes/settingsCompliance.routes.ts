import { Router } from "express";
import * as ctrl from "../controllers/settingsCompliance.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { asyncHandler } from "../middlewares/error.middleware";
import { validateBody } from "../middlewares/validation.middleware";
import {
  alertIdsSchema,
  createMandateSchema,
  toggleChannelSchema,
  updateMandateSchema,
  updatePreferencesSchema,
} from "../validators/settingsCompliance.validator";

const settingsRoutes = Router();
settingsRoutes.use(requireAuth);
settingsRoutes.get("/", asyncHandler(ctrl.getSettings));
settingsRoutes.post("/api-keys/rotate", asyncHandler(ctrl.rotateApiKey));
settingsRoutes.get("/mandates", asyncHandler(ctrl.listMandates));
settingsRoutes.post("/mandates", validateBody(createMandateSchema), asyncHandler(ctrl.createMandate));
settingsRoutes.patch("/mandates/:id", validateBody(updateMandateSchema), asyncHandler(ctrl.updateMandate));

const complianceRoutes = Router();
complianceRoutes.use(requireAuth);
complianceRoutes.get("/alerts", asyncHandler(ctrl.listAlerts));
complianceRoutes.patch("/alerts/read", validateBody(alertIdsSchema), asyncHandler(ctrl.markAlertsRead));
complianceRoutes.delete("/alerts", validateBody(alertIdsSchema), asyncHandler(ctrl.deleteAlerts));
complianceRoutes.get("/preferences", asyncHandler(ctrl.getPreferences));
complianceRoutes.patch(
  "/preferences",
  validateBody(updatePreferencesSchema),
  asyncHandler(ctrl.updatePreferences)
);
complianceRoutes.patch(
  "/channels/:id",
  validateBody(toggleChannelSchema),
  asyncHandler(ctrl.toggleChannel)
);
complianceRoutes.get("/history", asyncHandler(ctrl.getHistory));

export { settingsRoutes, complianceRoutes };
