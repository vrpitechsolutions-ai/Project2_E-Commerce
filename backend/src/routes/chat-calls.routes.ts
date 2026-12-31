
import { Router } from "express";
import type { PrismaClient } from "@prisma/client";

import { ChatCallsRepository } from "../repositories/chat-calls.repository";
import { ChatCallsService } from "../services/chat-calls.service";
import { ChatCallsController } from "../controllers/chat-calls.controller";

const createChatCallsRoutes = (
  prisma: PrismaClient,
  authenticate: any
) => {
  const router = Router();

  const repository = new ChatCallsRepository(prisma);
  const service = new ChatCallsService(repository);
  const controller = new ChatCallsController(service);

  router.use(authenticate);

  // Conversations
  router.post("/conversations", (req, res) =>
    controller.createConversation(req, res)
  );

  router.get("/conversations", (req, res) =>
    controller.getUserConversations(req, res)
  );

  router.get("/conversations/:conversationId/messages", (req, res) =>
    controller.getMessages(req, res)
  );

  // Messages
  router.post("/messages", (req, res) =>
    controller.sendMessage(req, res)
  );

  // Calls
  router.post("/calls", (req, res) =>
    controller.scheduleCall(req, res)
  );

  router.get("/calls", (req, res) =>
    controller.getUserCalls(req, res)
  );

  router.patch("/calls/:callId/status", (req, res) =>
    controller.updateCallStatus(req, res)
  );

  // Callbacks
  router.post("/callbacks", (req, res) =>
    controller.scheduleCallback(req, res)
  );

  router.get("/callbacks", (req, res) =>
    controller.getUserCallbacks(req, res)
  );

  return router;
};

export default createChatCallsRoutes;
