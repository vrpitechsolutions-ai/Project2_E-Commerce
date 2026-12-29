
import type { PrismaClient } from "@prisma/client";

import type {
  CreateConversationInput,
  SendMessageInput,
  ScheduleCallInput,
  UpdateCallStatusInput,
  ScheduleCallbackInput,
} from "../types/chat-calls.types";

export class ChatCallsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  // Check whether a user belongs to a conversation
  private async isConversationParticipant(
    conversationId: number,
    userId: number
  ): Promise<boolean> {
    const participant =
      await this.prisma.conversationParticipant.findUnique({
        where: {
          conversationId_userId: {
            conversationId,
            userId,
          },
        },
      });

    return Boolean(participant);
  }

  // Create direct or group conversation
  async createConversation(
    createdById: number,
    input: CreateConversationInput
  ) {
    const participantIds = [
      ...new Set([createdById, ...input.participantIds]),
    ];

    const existingUsers = await this.prisma.userAccount.findMany({
      where: {
        id: { in: participantIds },
      },
      select: { id: true },
    });

    if (existingUsers.length !== participantIds.length) {
      throw new Error("One or more participants do not exist");
    }

    if (input.type === "direct" && participantIds.length !== 2) {
      throw new Error(
        "A direct conversation must have exactly two participants"
      );
    }

    return this.prisma.conversation.create({
      data: {
        type: input.type,
        title: input.title,
        createdById,
        participants: {
          create: participantIds.map((userId) => ({
            userId,
          })),
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                displayName: true,
              },
            },
          },
        },
      },
    });
  }

  // Retrieve conversations belonging to a user
  async getUserConversations(userId: number) {
    return this.prisma.conversation.findMany({
      where: {
        participants: {
          some: {
            userId,
            archivedAt: null,
          },
        },
        status: "active",
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                displayName: true,
              },
            },
          },
        },
        messages: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    });
  }

  // Retrieve messages from a conversation
  async getMessages(
    userId: number,
    conversationId: number,
    page = 1,
    limit = 50
  ) {
    const isParticipant = await this.isConversationParticipant(
      conversationId,
      userId
    );

    if (!isParticipant) {
      throw new Error("You are not a participant in this conversation");
    }

    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));

    const [messages, total] = await this.prisma.$transaction([
      this.prisma.chatMessage.findMany({
        where: { conversationId },
        include: {
          sender: {
            select: {
              id: true,
              fullName: true,
              displayName: true,
            },
          },
          attachment: true,
        },
        orderBy: {
          createdAt: "asc",
        },
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
      }),
      this.prisma.chatMessage.count({
        where: { conversationId },
      }),
    ]);

    return {
      messages,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  // Send a message
  async sendMessage(userId: number, input: SendMessageInput) {
    const isParticipant = await this.isConversationParticipant(
      input.conversationId,
      userId
    );

    if (!isParticipant) {
      throw new Error("You are not a participant in this conversation");
    }

    if (input.attachmentId) {
      const attachment = await this.prisma.attachment.findUnique({
        where: {
          id: input.attachmentId,
        },
      });

      if (!attachment) {
        throw new Error("Attachment not found");
      }

      if (input.messageType === "text") {
        throw new Error(
          "An attachment message must have image or file message type"
        );
      }
    }

    const message = await this.prisma.chatMessage.create({
      data: {
        conversationId: input.conversationId,
        senderId: userId,
        content: input.content,
        messageType: input.messageType ?? "text",
        attachmentId: input.attachmentId,
      },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            displayName: true,
          },
        },
        attachment: true,
      },
    });

    await this.prisma.conversation.update({
      where: {
        id: input.conversationId,
      },
      data: {
        updatedAt: new Date(),
      },
    });

    return message;
  }

  // Schedule a voice or video call
  async scheduleCall(userId: number, input: ScheduleCallInput) {
    const isParticipant = await this.isConversationParticipant(
      input.conversationId,
      userId
    );

    if (!isParticipant) {
      throw new Error("You are not a participant in this conversation");
    }

    if (input.scheduledAt <= new Date()) {
      throw new Error("Call must be scheduled for a future date and time");
    }

    return this.prisma.callBooking.create({
      data: {
        conversationId: input.conversationId,
        organizerId: userId,
        callType: input.callType,
        scheduledAt: input.scheduledAt,
      },
      include: {
        organizer: {
          select: {
            id: true,
            fullName: true,
            displayName: true,
          },
        },
        conversation: true,
      },
    });
  }

  // Retrieve calls for a user
  async getUserCalls(userId: number) {
    return this.prisma.callBooking.findMany({
      where: {
        conversation: {
          participants: {
            some: {
              userId,
              archivedAt: null,
            },
          },
        },
      },
      include: {
        organizer: {
          select: {
            id: true,
            fullName: true,
            displayName: true,
          },
        },
        conversation: true,
      },
      orderBy: {
        scheduledAt: "desc",
      },
    });
  }

  // Update call status
  async updateCallStatus(
    userId: number,
    input: UpdateCallStatusInput
  ) {
    const call = await this.prisma.callBooking.findUnique({
      where: {
        id: input.callId,
      },
    });

    if (!call) {
      throw new Error("Call not found");
    }

    const isParticipant = await this.isConversationParticipant(
      call.conversationId,
      userId
    );

    if (!isParticipant) {
      throw new Error("You are not authorized to update this call");
    }

    const data: {
      status: string;
      startedAt?: Date;
      endedAt?: Date;
    } = {
      status: input.status,
    };

    if (input.status === "ongoing") {
      data.startedAt = new Date();
    }

    if (
      ["completed", "missed", "cancelled"].includes(input.status)
    ) {
      data.endedAt = new Date();
    }

    return this.prisma.callBooking.update({
      where: {
        id: input.callId,
      },
      data,
      include: {
        organizer: {
          select: {
            id: true,
            fullName: true,
            displayName: true,
          },
        },
        conversation: true,
      },
    });
  }

  // Schedule a callback
  async scheduleCallback(
    userId: number,
    input: ScheduleCallbackInput
  ) {
    const isParticipant = await this.isConversationParticipant(
      input.conversationId,
      userId
    );

    if (!isParticipant) {
      throw new Error("You are not a participant in this conversation");
    }

    if (input.scheduledAt <= new Date()) {
      throw new Error(
        "Callback must be scheduled for a future date and time"
      );
    }

    return this.prisma.callbackBooking.create({
      data: {
        conversationId: input.conversationId,
        requesterId: userId,
        scheduledAt: input.scheduledAt,
        notes: input.notes,
      },
      include: {
        requester: {
          select: {
            id: true,
            fullName: true,
            displayName: true,
          },
        },
        conversation: true,
      },
    });
  }

  // Retrieve callbacks for a user
  async getUserCallbacks(userId: number) {
    return this.prisma.callbackBooking.findMany({
      where: {
        conversation: {
          participants: {
            some: {
              userId,
              archivedAt: null,
            },
          },
        },
      },
      include: {
        requester: {
          select: {
            id: true,
            fullName: true,
            displayName: true,
          },
        },
        conversation: true,
      },
      orderBy: {
        scheduledAt: "desc",
      },
    });
  }
}
