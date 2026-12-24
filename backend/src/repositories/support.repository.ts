import type { Attachment, Prisma, PrismaClient, Ticket, TicketMessage } from "@prisma/client";

export type TicketMessageWithAttachment = TicketMessage & {
  attachment: Attachment | null;
};

export interface TicketListFilter {
  status?: string;
  priority?: string;
  search?: string;
  limit: number;
  offset: number;
}

export class SupportRepository {
  constructor(private readonly db: PrismaClient) {}

  async listTickets(
    userIntId: number,
    isAdmin: boolean,
    filter: TicketListFilter
  ): Promise<Ticket[]> {
    const where: Prisma.TicketWhereInput = {};
    if (!isAdmin) where.userId = userIntId;
    if (filter.status) where.status = filter.status;
    if (filter.priority) where.priority = filter.priority;
    if (filter.search) {
      where.OR = [
        { ticketRef: { contains: filter.search, mode: "insensitive" } },
        { subject: { contains: filter.search, mode: "insensitive" } },
        { category: { contains: filter.search, mode: "insensitive" } },
      ];
    }

    return this.db.ticket.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: filter.limit,
      skip: filter.offset,
    });
  }

  async findByTicketRef(ticketRef: string): Promise<Ticket | null> {
    return this.db.ticket.findUnique({ where: { ticketRef } });
  }

  async createTicket(params: {
    ticketRef: string;
    userIntId: number;
    subject: string;
    category: string;
    priority: string;
    description?: string;
  }): Promise<Ticket> {
    return this.db.ticket.create({
      data: {
        ticketRef: params.ticketRef,
        userId: params.userIntId,
        subject: params.subject,
        category: params.category,
        priority: params.priority,
        status: "new",
        description: params.description ?? null,
        isEscalated: false,
      },
    });
  }

  async escalateTicket(ticketId: number): Promise<Ticket> {
    return this.db.ticket.update({
      where: { id: ticketId },
      data: {
        priority: "high",
        status: "in_progress",
        isEscalated: true,
      },
    });
  }

  async listMessages(ticketId: number): Promise<TicketMessageWithAttachment[]> {
    return this.db.ticketMessage.findMany({
      where: { ticketId },
      include: { attachment: true },
      orderBy: { createdAt: "asc" },
    });
  }

  async createMessage(params: {
    ticketId: number;
    senderIntId: number;
    senderType: "patron" | "agent" | "system";
    body: string;
    attachmentName?: string;
    isInternal?: boolean;
  }): Promise<TicketMessageWithAttachment> {
    return this.db.$transaction(async (tx) => {
      let attachmentId: number | null = null;
      if (params.attachmentName) {
        const safeName = params.attachmentName.replace(/[\\/]/g, "_");
        const att = await tx.attachment.create({
          data: {
            uploadedBy: params.senderIntId,
            ownerType: "message",
            filename: safeName,
            storagePath: `pending-upload/${safeName}`,
            isEncrypted: true,
          },
        });
        attachmentId = att.id;
      }

      const created = await tx.ticketMessage.create({
        data: {
          ticketId: params.ticketId,
          senderId: params.senderIntId,
          senderType: params.senderType,
          body: params.body,
          isInternal: params.isInternal ?? false,
          attachmentId,
        },
        include: { attachment: true },
      });

      if (attachmentId) {
        await tx.attachment.update({
          where: { id: attachmentId },
          data: { ownerId: created.id },
        });
      }

      return created;
    });
  }

  async writeAuditLog(params: {
    userId: string;
    userRole: string;
    action: string;
    entityId: string;
    ipAddress?: string;
    summary: string;
  }): Promise<void> {
    await this.db.auditLog.create({
      data: {
        userId: params.userId,
        userRole: params.userRole,
        action: params.action,
        entityType: "support_ticket",
        entityId: params.entityId,
        ipAddress: params.ipAddress,
        detailsJson: JSON.stringify({ summary: params.summary }),
      },
    });
  }

  async listTicketAuditLogs(userId: string, isAdmin: boolean) {
    return this.db.auditLog.findMany({
      where: {
        entityType: "support_ticket",
        ...(isAdmin ? {} : { userId }),
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  }
}
