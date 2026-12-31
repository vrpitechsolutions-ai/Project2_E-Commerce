
import { z } from "zod";

export const createConversationSchema = z.object({
  type: z.enum(["direct", "group"]),
  participantIds: z
    .array(z.number().int().positive())
    .min(1, "At least one participant is required"),
  title: z.string().trim().min(1).max(100).optional(),
});

export const sendMessageSchema = z.object({
  conversationId: z.number().int().positive(),
  content: z.string().trim().min(1).max(5000),
  messageType: z.enum(["text", "image", "file"]).default("text"),
  attachmentId: z.number().int().positive().optional(),
});

export const scheduleCallSchema = z.object({
  conversationId: z.number().int().positive(),
  callType: z.enum(["voice", "video"]),
  scheduledAt: z.coerce.date(),
});

export const updateCallStatusSchema = z.object({
  status: z.enum([
    "scheduled",
    "ringing",
    "ongoing",
    "completed",
    "missed",
    "cancelled",
  ]),
});

export const scheduleCallbackSchema = z.object({
  conversationId: z.number().int().positive(),
  scheduledAt: z.coerce.date(),
  notes: z.string().trim().max(1000).optional(),
});

export const conversationIdSchema = z.object({
  conversationId: z.coerce.number().int().positive(),
});

export const messageIdSchema = z.object({
  messageId: z.coerce.number().int().positive(),
});

export const callIdSchema = z.object({
  callId: z.coerce.number().int().positive(),
});
