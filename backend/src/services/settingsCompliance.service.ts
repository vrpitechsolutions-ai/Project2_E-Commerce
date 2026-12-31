import crypto from "node:crypto";
import type {
  AutopayMandate,
  DispatchChannel,
  Notification,
  UserAccount,
} from "@prisma/client";
import { AppError, ForbiddenError } from "../middlewares/error.middleware";
import { SettingsComplianceRepository } from "../repositories/settingsCompliance.repository";
import { maskEmail } from "../utils/password.utils";
import type {
  AlertIdsInput,
  CreateMandateInput,
  ListAlertsQueryInput,
  ToggleChannelInput,
  UpdateMandateInput,
  UpdatePreferencesInput,
} from "../validators/settingsCompliance.validator";

function paiseToInr(paise: bigint | null): number | null {
  if (paise === null) return null;
  return Number(paise) / 100;
}

function hashSecret(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

function formatMandate(m: AutopayMandate) {
  return {
    id: m.id,
    payee_name: m.payeeName,
    mandate_type: m.mandateType,
    limit_paise: m.limitPaise.toString(),
    limit_inr: paiseToInr(m.limitPaise),
    frequency: m.frequency,
    next_debit_date: m.nextDebitDate?.toISOString().slice(0, 10) ?? null,
    est_amount_inr: paiseToInr(m.estAmountPaise),
    status: m.status,
    created_at: m.createdAt.toISOString(),
  };
}

function formatAlert(n: Notification) {
  return {
    id: n.id,
    category: n.category,
    title: n.title,
    body: n.body,
    badge_label: n.badgeLabel,
    priority: n.priority,
    action_label: n.actionLabel,
    action_url: n.actionUrl,
    is_read: n.isRead,
    created_at: n.createdAt.toISOString(),
  };
}

function formatChannel(c: DispatchChannel) {
  return {
    id: c.id,
    channel_type: c.channelType,
    label: c.label,
    destination_masked: c.destinationMasked,
    status: c.status,
    is_enabled: c.isEnabled,
  };
}

function maskIban(iban: string): string {
  return `•••• ${iban.slice(-4)}`;
}

export class SettingsComplianceService {
  constructor(private readonly repo: SettingsComplianceRepository) {}

  async getSettings(user: UserAccount) {
    const [apiKey, mandates, accounts] = await Promise.all([
      this.repo.findActiveApiKey(user.id),
      this.repo.listMandates(user.id),
      this.repo.listBankAccounts(user.userId),
    ]);

    return {
      clientId: apiKey?.clientIdentifier ?? null,
      secretMasked: apiKey?.secretLast4 ? `sk_live_••••••••${apiKey.secretLast4}` : null,
      lastRotatedAt: apiKey?.lastRotatedAt?.toISOString() ?? null,
      apiCalls: [
        { day: "Mon", calls: 0 },
        { day: "Tue", calls: 0 },
        { day: "Wed", calls: 0 },
        { day: "Thu", calls: 0 },
        { day: "Fri", calls: 0 },
        { day: "Sat", calls: 0 },
        { day: "Sun", calls: 0 },
      ],
      mandates: mandates.map(formatMandate),
      accounts: accounts.map((a) => ({
        id: a.accountId,
        iban_masked: maskIban(a.iban),
        currency: a.currency,
        balance: a.balance.toString(),
      })),
      primaryAccountId: accounts[0]?.accountId ?? null,
    };
  }

  async rotateApiKey(user: UserAccount, ipAddress?: string) {
    const clientIdentifier = `aur_live_client_${crypto.randomBytes(6).toString("hex")}`;
    const plaintextSecret = `sk_live_${crypto.randomBytes(24).toString("hex")}`;
    const secretLast4 = plaintextSecret.slice(-4);

    const created = await this.repo.rotateApiKey({
      userIntId: user.id,
      clientIdentifier,
      secretHash: hashSecret(plaintextSecret),
      secretLast4,
    });

    await this.repo.writeAuditLog({
      userId: user.userId,
      userRole: user.role,
      action: "api_key.rotated",
      entityType: "api_key",
      entityId: String(created.id),
      ipAddress,
      summary: `API key ${created.clientIdentifier} rotated`,
    });

    return {
      client_id: created.clientIdentifier,
      secret_key: plaintextSecret, // Returned ONCE only
      secret_last4: created.secretLast4,
      environment: created.environment,
      last_rotated_at: created.lastRotatedAt?.toISOString() ?? null,
      warning: "Store this secret securely now — it will not be shown again.",
    };
  }

  async listMandates(user: UserAccount) {
    const mandates = await this.repo.listMandates(user.id);
    return mandates.map(formatMandate);
  }

  async createMandate(user: UserAccount, input: CreateMandateInput, ipAddress?: string) {
    const nextDebitDate = input.next_debit_date ? new Date(input.next_debit_date) : null;
    if (nextDebitDate && Number.isNaN(nextDebitDate.getTime())) {
      throw new AppError("Invalid next_debit_date format.", 422);
    }

    const created = await this.repo.createMandate({
      userIntId: user.id,
      payeeName: input.payee_name,
      mandateType: input.mandate_type,
      limitPaise: BigInt(Math.round(input.limit_inr * 100)),
      frequency: input.frequency,
      nextDebitDate,
      estAmountPaise:
        input.est_amount_inr !== undefined ? BigInt(Math.round(input.est_amount_inr * 100)) : null,
    });

    await this.repo.writeAuditLog({
      userId: user.userId,
      userRole: user.role,
      action: "mandate.created",
      entityType: "autopay_mandate",
      entityId: String(created.id),
      ipAddress,
      summary: `Autopay mandate created for ${created.payeeName}`,
    });

    return formatMandate(created);
  }

  async updateMandate(
    user: UserAccount,
    mandateId: number,
    input: UpdateMandateInput,
    ipAddress?: string
  ) {
    const existing = await this.repo.findMandateById(mandateId);
    if (!existing) {
      throw new AppError("Autopay mandate not found.", 404);
    }
    if (existing.userId !== user.id) {
      throw new ForbiddenError("You do not have access to this autopay mandate.");
    }

    const updated = await this.repo.updateMandate(mandateId, {
      status: input.status,
      limitPaise:
        input.limit_inr !== undefined ? BigInt(Math.round(input.limit_inr * 100)) : undefined,
    });

    await this.repo.writeAuditLog({
      userId: user.userId,
      userRole: user.role,
      action: "mandate.updated",
      entityType: "autopay_mandate",
      entityId: String(updated.id),
      ipAddress,
      summary: `Autopay mandate ${updated.id} updated`,
    });

    return formatMandate(updated);
  }

  async listAlerts(user: UserAccount, query: ListAlertsQueryInput) {
    const { items, total } = await this.repo.listAlerts(user.id, query);
    return {
      items: items.map(formatAlert),
      total,
      limit: query.limit,
      offset: query.offset,
    };
  }

  async markAlertsRead(user: UserAccount, input: AlertIdsInput) {
    const updatedCount = await this.repo.markAlertsRead(user.id, input.ids);
    return { updated_count: updatedCount };
  }

  async deleteAlerts(user: UserAccount, input: AlertIdsInput) {
    await this.repo.deleteAlerts(user.id, input.ids);
  }

  async getPreferences(user: UserAccount) {
    const emailMasked = user.email ? maskEmail(user.email) : "No email linked";
    const [pref, channels] = await Promise.all([
      this.repo.getOrCreatePreferences(user.id),
      this.repo.listOrBootstrapChannels(user.id, emailMasked),
    ]);
    return {
      focus_mode: pref.focusMode,
      updated_at: pref.updatedAt.toISOString(),
      channels: channels.map(formatChannel),
    };
  }

  async updatePreferences(user: UserAccount, input: UpdatePreferencesInput) {
    const pref = await this.repo.updatePreferences(user.id, input.focus_mode);
    return {
      focus_mode: pref.focusMode,
      updated_at: pref.updatedAt.toISOString(),
    };
  }

  async toggleChannel(user: UserAccount, channelId: number, input: ToggleChannelInput) {
    const existing = await this.repo.findChannelById(channelId);
    if (!existing) {
      throw new AppError("Dispatch channel not found.", 404);
    }
    if (existing.userId !== user.id) {
      throw new ForbiddenError("You do not have access to this dispatch channel.");
    }
    const updated = await this.repo.toggleChannel(channelId, input.is_enabled);
    return formatChannel(updated);
  }

  async getHistory(user: UserAccount) {
    const logs = await this.repo.listComplianceHistory(user.userId);
    return logs.map((l) => ({
      id: l.id,
      action: l.action,
      entity_type: l.entityType,
      entity_id: l.entityId,
      ip_address: l.ipAddress,
      details: l.detailsJson,
      created_at: l.createdAt.toISOString(),
    }));
  }
}
