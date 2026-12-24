import crypto from "node:crypto";
import { Prisma, type Ticket, type UserAccount } from "@prisma/client";
import { AppError, ForbiddenError } from "../middlewares/error.middleware";
import {
  SupportRepository,
  type TicketMessageWithAttachment,
} from "../repositories/support.repository";
import type {
  CreateTicketInput,
  ListTicketsQueryInput,
  MessageDto,
  SendMessageInput,
  TicketDto,
} from "../validators/support.validator";

function toDbCategory(input: string): string {
  const lower = input.toLowerCase();
  if (lower.includes("wire") || lower.includes("escrow") || lower.includes("transfer")) {
    return "wire_transfers";
  }
  if (lower.includes("card")) return "cards";
  if (lower.includes("treasury") || lower.includes("bullion") || lower.includes("gold")) {
    return "treasury";
  }
  if (lower.includes("compliance") || lower.includes("tax") || lower.includes("invoic")) {
    return "compliance";
  }
  if (lower.includes("concierge") || lower.includes("aviation") || lower.includes("lifestyle")) {
    return "concierge";
  }
  return "other";
}

function fromDbCategory(dbCat: string): string {
  switch (dbCat) {
    case "wire_transfers":
      return "Wire & High-Value Transfers";
    case "cards":
      return "Cards & Vault Access";
    case "treasury":
      return "Treasury & Bullion";
    case "compliance":
      return "Compliance & Invoicing";
    case "concierge":
      return "Concierge & Lifestyle";
    default:
      return "General Inquiry";
  }
}

function toDbPriority(fePriority: string): string {
  switch (fePriority) {
    case "High / Urgent":
      return "high";
    case "Low":
      return "low";
    default:
      return "medium";
  }
}

function fromDbPriority(dbPriority: string): string {
  switch (dbPriority) {
    case "high":
      return "High / Urgent";
    case "low":
      return "Low";
    default:
      return "Medium";
  }
}

function toDbStatus(feStatus: string): string {
  switch (feStatus) {
    case "Open":
      return "new";
    case "In Progress":
      return "in_progress";
    case "Resolved":
      return "resolved";
    default:
      return "new";
  }
}

function fromDbStatus(dbStatus: string): string {
  switch (dbStatus) {
    case "in_progress":
    case "assigned":
      return "In Progress";
    case "resolved":
    case "closed":
      return "Resolved";
    default:
      return "Open";
  }
}

function deriveIcon(dbCategory: string): string {
  switch (dbCategory) {
    case "cards":
      return "card";
    case "compliance":
      return "tax";
    case "concierge":
      return "air";
    case "wire_transfers":
      return "lock";
    default:
      return "bank";
  }
}

function deriveDesk(t: Ticket): string {
  if (t.assignedAgentId) return "Assigned Desk";
  switch (t.category) {
    case "wire_transfers":
      return "Zurich Desk";
    case "cards":
      return "Concierge Travel";
    case "treasury":
      return "Custody Vault";
    case "compliance":
      return "Legal Escrow";
    case "concierge":
      return "Aviation Escrow";
    default:
      return "Unassigned";
  }
}

function formatTicket(t: Ticket): TicketDto {
  return {
    id: t.ticketRef,
    subject: t.subject,
    category: fromDbCategory(t.category),
    priority: fromDbPriority(t.priority),
    status: fromDbStatus(t.status),
    date: t.createdAt.toISOString(),
    desk: deriveDesk(t),
    icon: deriveIcon(t.category),
  };
}

function formatMessage(m: TicketMessageWithAttachment): MessageDto {
  const dto: MessageDto = {
    from: m.senderType === "agent" ? "agent" : "me",
    time: m.createdAt.toISOString(),
    text: m.body,
  };
  if (m.attachment?.filename) dto.file = m.attachment.filename;
  if (m.isInternal) dto.note = m.body;
  return dto;
}

export class SupportService {
  constructor(private readonly repo: SupportRepository) {}

  private async getAuthorizedTicket(ticketRef: string, user: UserAccount): Promise<Ticket> {
    const ticket = await this.repo.findByTicketRef(ticketRef);
    if (!ticket) {
      throw new AppError("Support ticket not found.", 404);
    }
    if (user.role !== "admin" && ticket.userId !== user.id) {
      throw new ForbiddenError("You do not have access to this support ticket.");
    }
    return ticket;
  }

  async listTickets(user: UserAccount, query: ListTicketsQueryInput): Promise<TicketDto[]> {
    const rows = await this.repo.listTickets(user.id, user.role === "admin", {
      status: query.status ? toDbStatus(query.status) : undefined,
      priority: query.priority ? toDbPriority(query.priority) : undefined,
      search: query.search,
      limit: query.limit,
      offset: query.offset,
    });
    return rows.map(formatTicket);
  }

  async createTicket(
    user: UserAccount,
    input: CreateTicketInput,
    ipAddress?: string
  ): Promise<TicketDto> {
    const dbCategory = toDbCategory(input.category);
    const dbPriority = toDbPriority(input.priority);

    let created: Ticket | null = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const suffix = crypto.randomInt(1000, 9999);
      const ticketRef = `#TKN-${suffix}-NEW`;
      try {
        created = await this.repo.createTicket({
          ticketRef,
          userIntId: user.id,
          subject: input.subject,
          category: dbCategory,
          priority: dbPriority,
          description: input.category,
        });
        break;
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
          continue;
        }
        throw err;
      }
    }

    if (!created) {
      throw new AppError("Unable to generate a unique ticket reference. Please retry.", 503);
    }

    await this.repo.writeAuditLog({
      userId: user.userId,
      userRole: user.role,
      action: "ticket.created",
      entityId: created.ticketRef,
      ipAddress,
      summary: `${created.ticketRef} created`,
    });

    return formatTicket(created);
  }

  async escalateTicket(ticketRef: string, user: UserAccount, ipAddress?: string): Promise<void> {
    const ticket = await this.getAuthorizedTicket(ticketRef, user);
    await this.repo.escalateTicket(ticket.id);
    await this.repo.writeAuditLog({
      userId: user.userId,
      userRole: user.role,
      action: "ticket.escalated",
      entityId: ticket.ticketRef,
      ipAddress,
      summary: `${ticket.ticketRef} escalated`,
    });
  }

  async listMessages(ticketRef: string, user: UserAccount): Promise<MessageDto[]> {
    const ticket = await this.getAuthorizedTicket(ticketRef, user);
    const messages = await this.repo.listMessages(ticket.id);
    return messages.map(formatMessage);
  }

  async sendMessage(
    ticketRef: string,
    user: UserAccount,
    input: SendMessageInput,
    ipAddress?: string
  ): Promise<MessageDto> {
    const ticket = await this.getAuthorizedTicket(ticketRef, user);
    const created = await this.repo.createMessage({
      ticketId: ticket.id,
      senderIntId: user.id,
      senderType: user.role === "admin" ? "agent" : "patron",
      body: input.text,
      attachmentName: input.file_name,
      isInternal: Boolean(input.note),
    });

    await this.repo.writeAuditLog({
      userId: user.userId,
      userRole: user.role,
      action: "ticket.replied",
      entityId: ticket.ticketRef,
      ipAddress,
      summary: `Reply sent on ${ticket.ticketRef}`,
    });

    return formatMessage(created);
  }

  async listAuditLog(user: UserAccount): Promise<string[]> {
    const logs = await this.repo.listTicketAuditLogs(user.userId, user.role === "admin");
    return logs.map((l) => {
      let summary = l.action;
      if (l.detailsJson) {
        try {
          const parsed = JSON.parse(l.detailsJson) as { summary?: string };
          if (parsed.summary) summary = parsed.summary;
        } catch {
          // keep action fallback
        }
      }
      return `${l.createdAt.toISOString()}: ${summary}`;
    });
  }
}
