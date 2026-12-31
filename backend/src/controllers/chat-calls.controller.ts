
import type { Request, Response } from "express";
import { ChatCallsService } from "../services/chat-calls.service";

import {
  createConversationSchema,
  sendMessageSchema,
  scheduleCallSchema,
  updateCallStatusSchema,
  scheduleCallbackSchema,
  conversationIdSchema,
} from "../validators/chat-calls.validator";

export class ChatCallsController {
  constructor(private readonly chatCallsService: ChatCallsService) {}

  private getUserId(req: Request): number {
    const user = (req as any).currentUser;
    const userId = Number(user?.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      throw new Error("Authenticated user ID is missing or invalid");
    }

    return userId;
  }

  private handleError(res: Response, error: unknown) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred";

    const statusCode =
      message.includes("not a participant") ||
      message.includes("not authorized")
        ? 403
        : message.includes("not found")
          ? 404
          : message.includes("must be") ||
              message.includes("exactly two") ||
              message.includes("do not exist") ||
              message.includes("must have") ||
              message.includes("invalid")
            ? 400
            : 500;

    return res.status(statusCode).json({
      success: false,
      message,
    });
  }

  async createConversation(req: Request, res: Response) {
    try {
      const userId = this.getUserId(req);
      const input = createConversationSchema.parse(req.body);

      const conversation =
        await this.chatCallsService.createConversation(userId, input);

      return res.status(201).json({
        success: true,
        message: "Conversation created successfully",
        data: conversation,
      });
    } catch (error) {
      return this.handleError(res, error);
    }
  }

  async getUserConversations(req: Request, res: Response) {
    try {
      const userId = this.getUserId(req);

      const conversations =
        await this.chatCallsService.getUserConversations(userId);

      return res.status(200).json({
        success: true,
        message: "Conversations retrieved successfully",
        data: conversations,
      });
    } catch (error) {
      return this.handleError(res, error);
    }
  }

  async getMessages(req: Request, res: Response) {
    try {
      const userId = this.getUserId(req);
      const params = conversationIdSchema.parse(req.params);

      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));

      const result = await this.chatCallsService.getMessages(
        userId,
        params.conversationId,
        page,
        limit
      );

      return res.status(200).json({
        success: true,
        message: "Messages retrieved successfully",
        data: result,
      });
    } catch (error) {
      return this.handleError(res, error);
    }
  }

  async sendMessage(req: Request, res: Response) {
    try {
      const userId = this.getUserId(req);
      const input = sendMessageSchema.parse(req.body);

      const message = await this.chatCallsService.sendMessage(userId, input);

      return res.status(201).json({
        success: true,
        message: "Message sent successfully",
        data: message,
      });
    } catch (error) {
      return this.handleError(res, error);
    }
  }

  async scheduleCall(req: Request, res: Response) {
    try {
      const userId = this.getUserId(req);
      const input = scheduleCallSchema.parse(req.body);

      const call = await this.chatCallsService.scheduleCall(userId, input);

      return res.status(201).json({
        success: true,
        message: "Call scheduled successfully",
        data: call,
      });
    } catch (error) {
      return this.handleError(res, error);
    }
  }

  async getUserCalls(req: Request, res: Response) {
    try {
      const userId = this.getUserId(req);
      const calls = await this.chatCallsService.getUserCalls(userId);

      return res.status(200).json({
        success: true,
        message: "Calls retrieved successfully",
        data: calls,
      });
    } catch (error) {
      return this.handleError(res, error);
    }
  }

  async updateCallStatus(req: Request, res: Response) {
    try {
      const userId = this.getUserId(req);
      const callId = Number(req.params.callId);

      if (!Number.isInteger(callId) || callId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid call ID",
        });
      }

      const input = updateCallStatusSchema.parse(req.body);

      const call = await this.chatCallsService.updateCallStatus(userId, {
        callId,
        status: input.status,
      });

      return res.status(200).json({
        success: true,
        message: "Call status updated successfully",
        data: call,
      });
    } catch (error) {
      return this.handleError(res, error);
    }
  }

  async scheduleCallback(req: Request, res: Response) {
    try {
      const userId = this.getUserId(req);
      const input = scheduleCallbackSchema.parse(req.body);

      const callback = await this.chatCallsService.scheduleCallback(
        userId,
        input
      );

      return res.status(201).json({
        success: true,
        message: "Callback scheduled successfully",
        data: callback,
      });
    } catch (error) {
      return this.handleError(res, error);
    }
  }

  async getUserCallbacks(req: Request, res: Response) {
    try {
      const userId = this.getUserId(req);

      const callbacks =
        await this.chatCallsService.getUserCallbacks(userId);

      return res.status(200).json({
        success: true,
        message: "Callbacks retrieved successfully",
        data: callbacks,
      });
    } catch (error) {
      return this.handleError(res, error);
    }
  }
}
