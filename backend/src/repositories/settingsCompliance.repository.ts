import type {
  ApiKey,
  AutopayMandate,
  DispatchChannel,
  Notification,
  NotificationPreference,
  Prisma,
  PrismaClient,
} from "@prisma/client";
import type { ListAlertsQueryInput } from "../validators/settingsCompliance.validator";

export class SettingsComplianceRepository {
  constructor(private readonly db: PrismaClient) {}

  async findActiveApiKey(userIntId: number): Promise<ApiKey | null> {
    return this.db.apiKey.findFirst({
      where: { userId: userIntId, status: "active" },
      orderBy: { createdAt: "desc" },
    });
  }

  async rotateApiKey(params: {
    userIntId: number;
    clientIdentifier: string;
    secretHash: string;
    secretLast4: string;
  }): Promise<ApiKey> {
    return this.db.$transaction(async (tx) => {
      await tx.apiKey.updateMany({
        where: { userId: params.userIntId, status: "active" },
        data: { status: "revoked" },
      });
      return tx.apiKey.create({
        data: {
          userId: params.userIntId,
          clientIdentifier: params.clientIdentifier,
          secretHash: params.secretHash,
          secretLast4: params.secretLast4,
          environment: "production",
          status: "active",
          lastRotatedAt: new Date(),
        },
      });
    });
  }

  async listMandates(userIntId: number): Promise<AutopayMandate[]> {
    return this.db.autopayMandate.findMany({
      where: { userId: userIntId },
      orderBy: { createdAt: "desc" },
    });
  }

  async findMandateById(id: number): Promise<AutopayMandate | null> {
    return this.db.autopayMandate.findUnique({ where: { id } });
  }

  async createMandate(params: {
    userIntId: number;
    payeeName: string;
    mandateType: string;
    limitPaise: bigint;
    frequency: string;
    nextDebitDate?: Date | null;
    estAmountPaise?: bigint | null;
  }): Promise<AutopayMandate> {
    return this.db.autopayMandate.create({
      data: {
        userId: params.userIntId,
        payeeName: params.payeeName,
        mandateType: params.mandateType,
        limitPaise: params.limitPaise,
        frequency: params.frequency,
        nextDebitDate: params.nextDebitDate ?? null,
        estAmountPaise: params.estAmountPaise ?? null,
        status: "active",
      },
    });
  }

  async updateMandate(
    id: number,
    data: { status?: string; limitPaise?: bigint }
  ): Promise<AutopayMandate> {
    return this.db.autopayMandate.update({ where: { id }, data });
  }

  async listBankAccounts(userUuid: string) {
    return this.db.bankAccount.findMany({
      where: { userId: userUuid },
      orderBy: { createdAt: "asc" },
    });
  }

  async listAlerts(
    userIntId: number,
    query: ListAlertsQueryInput
  ): Promise<{ items: Notification[]; total: number }> {
    const where: Prisma.NotificationWhereInput = {
      userId: userIntId,
      isArchived: false,
    };
    if (query.category) where.category = query.category;
    if (query.priority) where.priority = query.priority;
    if (query.unread_only) where.isRead = false;
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: "insensitive" } },
        { body: { contains: query.search, mode: "insensitive" } },
        { badgeLabel: { contains: query.search, mode: "insensitive" } },
      ];
    }

    const [items, total] = await this.db.$transaction([
      this.db.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: query.limit,
        skip: query.offset,
      }),
      this.db.notification.count({ where }),
    ]);

    return { items, total };
  }

  async markAlertsRead(userIntId: number, ids: number[]): Promise<number> {
    const result = await this.db.notification.updateMany({
      where: { userId: userIntId, id: { in: ids } },
      data: { isRead: true },
    });
    return result.count;
  }

  async deleteAlerts(userIntId: number, ids: number[]): Promise<number> {
    const result = await this.db.notification.deleteMany({
      where: { userId: userIntId, id: { in: ids } },
    });
    return result.count;
  }

  async getOrCreatePreferences(userIntId: number): Promise<NotificationPreference> {
    return this.db.notificationPreference.upsert({
      where: { userId: userIntId },
      update: {},
      create: { userId: userIntId, focusMode: false },
    });
  }

  async updatePreferences(userIntId: number, focusMode: boolean): Promise<NotificationPreference> {
    return this.db.notificationPreference.upsert({
      where: { userId: userIntId },
      update: { focusMode },
      create: { userId: userIntId, focusMode },
    });
  }

  async listOrBootstrapChannels(
    userIntId: number,
    emailMasked: string
  ): Promise<DispatchChannel[]> {
    const existing = await this.db.dispatchChannel.findMany({
      where: { userId: userIntId },
      orderBy: { id: "asc" },
    });
    if (existing.length > 0) return existing;

    await this.db.dispatchChannel.createMany({
      data: [
        {
          userId: userIntId,
          channelType: "email",
          label: "Patron Custody Email",
          destinationMasked: emailMasked,
          status: "online",
          isEnabled: true,
        },
        {
          userId: userIntId,
          channelType: "hardware_key",
          label: "Hardware Security Key",
          destinationMasked: "YubiKey 5Ci (NFC/USB-C)",
          status: "paired",
          isEnabled: true,
        },
        {
          userId: userIntId,
          channelType: "sms",
          label: "Encrypted SMS Gateway",
          destinationMasked: "+91 ••••••",
          status: "active",
          isEnabled: true,
        },
        {
          userId: userIntId,
          channelType: "webhook",
          label: "Private Family Office API",
          destinationMasked: "TLS 1.3 Webhook Node",
          status: "relaying",
          isEnabled: true,
        },
      ],
    });

    return this.db.dispatchChannel.findMany({
      where: { userId: userIntId },
      orderBy: { id: "asc" },
    });
  }

  async findChannelById(id: number): Promise<DispatchChannel | null> {
    return this.db.dispatchChannel.findUnique({ where: { id } });
  }

  async toggleChannel(id: number, isEnabled: boolean): Promise<DispatchChannel> {
    return this.db.dispatchChannel.update({
      where: { id },
      data: {
        isEnabled,
        status: isEnabled ? "active" : "offline",
      },
    });
  }

  async writeAuditLog(params: {
    userId: string;
    userRole: string;
    action: string;
    entityType: string;
    entityId: string;
    ipAddress?: string;
    summary: string;
  }): Promise<void> {
    await this.db.auditLog.create({
      data: {
        userId: params.userId,
        userRole: params.userRole,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        ipAddress: params.ipAddress,
        detailsJson: JSON.stringify({ summary: params.summary }),
      },
    });
  }

  async listComplianceHistory(userId: string) {
    return this.db.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 30,
    });
  }
}
