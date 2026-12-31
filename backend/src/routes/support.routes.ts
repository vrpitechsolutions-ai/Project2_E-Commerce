import { Router } from "express";
import * as supportController from "../controllers/support.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { asyncHandler } from "../middlewares/error.middleware";
import { validateBody } from "../middlewares/validation.middleware";
import { createTicketSchema, sendMessageSchema } from "../validators/support.validator";

const supportRoutes = Router();

supportRoutes.use(requireAuth);
supportRoutes.get("/tickets", asyncHandler(supportController.listTickets));
supportRoutes.post("/tickets", validateBody(createTicketSchema), asyncHandler(supportController.createTicket));
supportRoutes.patch("/tickets/:id/escalate", asyncHandler(supportController.escalateTicket));
supportRoutes.get("/tickets/:id/messages", asyncHandler(supportController.listMessages));
supportRoutes.post(
  "/tickets/:id/messages",
  validateBody(sendMessageSchema),
  asyncHandler(supportController.sendMessage)
);
supportRoutes.get("/audit-log", asyncHandler(supportController.listAuditLog));

export { supportRoutes };
