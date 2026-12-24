import { z } from "zod";

export const ticketStatusEnum = z.enum(["Open", "In Progress", "Resolved"]);
export const ticketPriorityEnum = z.enum(["High / Urgent", "Medium", "Low"]);
export const ticketIconEnum = z.enum(["lock", "card", "bank", "tax", "air"]);

export const createTicketSchema = z.object({
  subject: z.string().trim().min(3).max(200),
  category: z.string().trim().min(2).max(120),
  priority: ticketPriorityEnum.default("Medium"),
});

export const listTicketsQuerySchema = z.object({
  status: ticketStatusEnum.optional(),
  priority: ticketPriorityEnum.optional(),
  search: z.string().trim().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const sendMessageSchema = z.object({
  text: z.string().trim().min(1).max(2000),
  file_name: z.string().trim().max(255).optional(),
  note: z.string().trim().max(500).optional(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type ListTicketsQueryInput = z.infer<typeof listTicketsQuerySchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;

export interface TicketDto {
  id: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  date: string;
  desk: string;
  icon: string;
}

export interface MessageDto {
  from: "me" | "agent";
  time: string;
  text: string;
  file?: string;
  note?: string;
}
