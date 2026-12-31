import crypto from "node:crypto";
import {
  type ShareKeyRow,
  type VaultDb,
  VaultRepository,
  vaultRepository,
} from "../repositories/vault.repository";
import type {
  CreateAddressInput,
  CreateConsignmentInput,
  CreateDocumentInput,
  CreatePickupInput,
  CreateShareKeyInput,
  ListConsignmentsQuery,
  ListDocumentsQuery,
  ListPickupsQuery,
  UpdateConsignmentEventInput,
  UpdateConsignmentInput,
  UpdateDocumentInput,
  UpdatePickupInput,
  UpsertConsignmentEventInput,
} from "../validators/vault.validator";

export class VaultError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export interface RequestActor {
  userId: number;
  role: string;
  ipAddress: string | null;
}

const DEFAULT_CONSIGNMENT_STEPS = [
  { stepNo: 1, title: "Intake & Assay", status: "active" },
  { stepNo: 2, title: "Vault Depository", status: "pending" },
  { stepNo: 3, title: "Escrow Clearing", status: "pending" },
  { stepNo: 4, title: "Armored Delivery", status: "pending" },
] as const;

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

function generateTrackingNo(): string {
  return `#AUR-VK-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

function isUniqueViolation(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as { code?: string; meta?: { code?: string } }).code;
  const metaCode = (err as { meta?: { code?: string } }).meta?.code;
  return code === "23505" || metaCode === "23505";
}

function toShareKeyView(row: ShareKeyRow) {
  const now = Date.now();
  const status = row.used_at
    ? "used"
    : new Date(row.expires_at).getTime() <= now
      ? "expired"
      : "active";
  return {
    id: row.id,
    document_id: row.document_id,
    status,
    expires_at: row.expires_at,
    used_at: row.used_at,
    created_by: row.created_by,
    created_at: row.created_at,
  };
}

export class VaultService {
  constructor(private readonly repo: VaultRepository = vaultRepository) {}

  // ------------------------------------------------------------------
  // Overview / Summary
  // ------------------------------------------------------------------
  async getSummary(userId: number) {
    const [consignments, pickups, documents, activeShareKeys] = await Promise.all([
      this.repo.getConsignmentSummary(userId),
      this.repo.getPickupSummary(userId),
      this.repo.getDocumentSummary(userId),
      this.repo.getActiveShareKeyCount(userId),
    ]);

    return {
      consignments,
      pickups,
      documents,
      active_share_keys: activeShareKeys,
    };
  }

  // ------------------------------------------------------------------
  // Consignments & 4-Step Tracking Timeline
  // ------------------------------------------------------------------
  async listConsignments(userId: number, query: ListConsignmentsQuery) {
    return this.repo.listConsignments(userId, query);
  }

  async getConsignment(actor: RequestActor, id: number) {
    const consignment = await this.repo.findConsignmentById(id, actor.userId);
    if (!consignment) {
      throw new VaultError(404, "Consignment not found.");
    }
    const events = await this.repo.listConsignmentEvents(consignment.id);
    return { ...consignment, events };
  }

  async createConsignment(actor: RequestActor, input: CreateConsignmentInput) {
    const trackingNo = input.tracking_no ?? generateTrackingNo();
    const existing = await this.repo.findConsignmentByTrackingNo(trackingNo);
    if (existing) {
      throw new VaultError(409, `Consignment tracking_no '${trackingNo}' already exists.`);
    }

    const provenanceHash =
      input.provenance_hash ??
      sha256Hex(`${trackingNo}:${actor.userId}:${input.item_name}:${input.declared_value_paise}:${Date.now()}`);

    try {
      return await this.repo.transaction(async (tx: VaultDb) => {
        const created = await this.repo.createConsignment(
          {
            trackingNo,
            userId: actor.userId,
            itemName: input.item_name,
            category: input.category,
            declaredValuePaise: input.declared_value_paise,
            status: input.status,
            escort: input.escort ?? null,
            destination: input.destination ?? null,
            depository: input.depository ?? null,
            assayPurity: input.assay_purity ?? null,
            insurer: input.insurer ?? null,
            custodyId: input.custody_id ?? null,
            provenanceHash,
          },
          tx
        );

        const events = [];
        for (const step of DEFAULT_CONSIGNMENT_STEPS) {
          const eventAt = step.status === "active" ? new Date().toISOString() : null;
          const eventHash =
            step.status === "active"
              ? sha256Hex(`${created.id}:${step.stepNo}:${step.title}:${eventAt}`)
              : null;
          const createdEvent = await this.repo.upsertConsignmentEvent(
            {
              consignmentId: created.id,
              stepNo: step.stepNo,
              title: step.title,
              location: input.depository ?? input.destination ?? null,
              status: step.status,
              eventAt,
              hash: eventHash,
              latitude: null,
              longitude: null,
            },
            tx
          );
          events.push(createdEvent);
        }

        await this.repo.writeAuditLog(
          {
            actorId: actor.userId,
            actorRole: actor.role,
            action: "consignment.create",
            entityType: "consignment",
            entityId: created.id,
            ipAddress: actor.ipAddress,
            details: { tracking_no: created.tracking_no, category: created.category },
          },
          tx
        );

        return { ...created, events };
      });
    } catch (err) {
      if (isUniqueViolation(err)) {
        throw new VaultError(409, `Consignment tracking_no '${trackingNo}' already exists.`);
      }
      throw err;
    }
  }

  async updateConsignment(actor: RequestActor, id: number, input: UpdateConsignmentInput) {
    return this.repo.transaction(async (tx: VaultDb) => {
      const existing = await this.repo.findConsignmentById(id, actor.userId, tx);
      if (!existing) {
        throw new VaultError(404, "Consignment not found.");
      }

      const updated = await this.repo.updateConsignment(
        id,
        actor.userId,
        {
          itemName: input.item_name ?? existing.item_name,
          category: input.category ?? existing.category,
          declaredValuePaise: input.declared_value_paise ?? existing.declared_value_paise,
          status: input.status ?? existing.status,
          escort: input.escort !== undefined ? input.escort : existing.escort,
          destination: input.destination !== undefined ? input.destination : existing.destination,
          depository: input.depository !== undefined ? input.depository : existing.depository,
          assayPurity: input.assay_purity !== undefined ? input.assay_purity : existing.assay_purity,
          insurer: input.insurer !== undefined ? input.insurer : existing.insurer,
          custodyId: input.custody_id !== undefined ? input.custody_id : existing.custody_id,
        },
        tx
      );
      if (!updated) {
        throw new VaultError(404, "Consignment not found.");
      }

      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "consignment.update",
          entityType: "consignment",
          entityId: id,
          ipAddress: actor.ipAddress,
          details: { updated_fields: Object.keys(input), status: updated.status },
        },
        tx
      );

      const events = await this.repo.listConsignmentEvents(id, tx);
      return { ...updated, events };
    });
  }

  async deleteConsignment(actor: RequestActor, id: number): Promise<void> {
    await this.repo.transaction(async (tx: VaultDb) => {
      const deleted = await this.repo.deleteConsignment(id, actor.userId, tx);
      if (deleted === 0) {
        throw new VaultError(404, "Consignment not found.");
      }
      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "consignment.delete",
          entityType: "consignment",
          entityId: id,
          ipAddress: actor.ipAddress,
          details: { consignment_id: id },
        },
        tx
      );
    });
  }

  async listConsignmentEvents(actor: RequestActor, consignmentId: number) {
    const consignment = await this.repo.findConsignmentById(consignmentId, actor.userId);
    if (!consignment) {
      throw new VaultError(404, "Consignment not found.");
    }
    return this.repo.listConsignmentEvents(consignmentId);
  }

  async upsertConsignmentEvent(
    actor: RequestActor,
    consignmentId: number,
    input: UpsertConsignmentEventInput
  ) {
    return this.repo.transaction(async (tx: VaultDb) => {
      const consignment = await this.repo.findConsignmentById(consignmentId, actor.userId, tx);
      if (!consignment) {
        throw new VaultError(404, "Consignment not found.");
      }

      const eventAt =
        input.event_at !== undefined
          ? input.event_at
          : input.status === "done" || input.status === "active"
            ? new Date().toISOString()
            : null;

      const hash =
        input.hash !== undefined
          ? input.hash
          : sha256Hex(`${consignmentId}:${input.step_no}:${input.title}:${input.status}:${eventAt ?? ""}`);

      const event = await this.repo.upsertConsignmentEvent(
        {
          consignmentId,
          stepNo: input.step_no,
          title: input.title,
          location: input.location ?? null,
          status: input.status,
          eventAt,
          hash,
          latitude: input.latitude ?? null,
          longitude: input.longitude ?? null,
        },
        tx
      );

      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "consignment_event.upsert",
          entityType: "consignment",
          entityId: consignmentId,
          ipAddress: actor.ipAddress,
          details: { step_no: event.step_no, status: event.status },
        },
        tx
      );

      return event;
    });
  }

  async updateConsignmentEvent(
    actor: RequestActor,
    consignmentId: number,
    stepNo: number,
    input: UpdateConsignmentEventInput
  ) {
    return this.repo.transaction(async (tx: VaultDb) => {
      const consignment = await this.repo.findConsignmentById(consignmentId, actor.userId, tx);
      if (!consignment) {
        throw new VaultError(404, "Consignment not found.");
      }
      const existing = await this.repo.findConsignmentEvent(consignmentId, stepNo, tx);
      if (!existing) {
        throw new VaultError(404, `Tracking step ${stepNo} not found for this consignment.`);
      }

      const nextStatus = input.status ?? existing.status;
      const nextTitle = input.title ?? existing.title;
      const nextEventAt =
        input.event_at !== undefined
          ? input.event_at
          : !existing.event_at && (nextStatus === "done" || nextStatus === "active")
            ? new Date().toISOString()
            : existing.event_at
              ? new Date(existing.event_at).toISOString()
              : null;

      const nextHash =
        input.hash !== undefined
          ? input.hash
          : existing.hash ?? sha256Hex(`${consignmentId}:${stepNo}:${nextTitle}:${nextStatus}:${nextEventAt ?? ""}`);

      const updated = await this.repo.upsertConsignmentEvent(
        {
          consignmentId,
          stepNo,
          title: nextTitle,
          location: input.location !== undefined ? input.location : existing.location,
          status: nextStatus,
          eventAt: nextEventAt,
          hash: nextHash,
          latitude: input.latitude !== undefined ? input.latitude : existing.latitude,
          longitude: input.longitude !== undefined ? input.longitude : existing.longitude,
        },
        tx
      );

      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "consignment_event.update",
          entityType: "consignment",
          entityId: consignmentId,
          ipAddress: actor.ipAddress,
          details: { step_no: stepNo, status: updated.status },
        },
        tx
      );

      return updated;
    });
  }

  // ------------------------------------------------------------------
  // Addresses & Armored Pickups
  // ------------------------------------------------------------------
  async listAddresses(userId: number) {
    return this.repo.listAddresses(userId);
  }

  async createAddress(actor: RequestActor, input: CreateAddressInput) {
    return this.repo.transaction(async (tx: VaultDb) => {
      if (input.is_default) {
        await this.repo.clearDefaultAddress(actor.userId, tx);
      }
      const created = await this.repo.createAddress(
        {
          userId: actor.userId,
          label: input.label,
          line1: input.line1,
          line2: input.line2 ?? null,
          city: input.city,
          state: input.state ?? null,
          postalCode: input.postal_code ?? null,
          country: input.country,
          isDefault: input.is_default,
        },
        tx
      );

      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "address.create",
          entityType: "address",
          entityId: created.id,
          ipAddress: actor.ipAddress,
          details: { label: created.label, city: created.city },
        },
        tx
      );

      return created;
    });
  }

  async listPickups(userId: number, query: ListPickupsQuery) {
    return this.repo.listPickups(userId, query);
  }

  async getPickup(actor: RequestActor, id: number) {
    const pickup = await this.repo.findPickupById(id, actor.userId);
    if (!pickup) {
      throw new VaultError(404, "Pickup not found.");
    }
    return pickup;
  }

  async createPickup(actor: RequestActor, input: CreatePickupInput) {
    return this.repo.transaction(async (tx: VaultDb) => {
      const address = await this.repo.findAddressById(input.address_id, actor.userId, tx);
      if (!address) {
        throw new VaultError(404, "Pickup address not found.");
      }

      const { id } = await this.repo.createPickup(
        {
          userId: actor.userId,
          addressId: input.address_id,
          windowStart: input.window_start,
          windowEnd: input.window_end,
          securityLevel: input.security_level,
          driverName: input.driver_name ?? null,
          callsign: input.callsign ?? null,
        },
        tx
      );

      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "pickup.create",
          entityType: "pickup",
          entityId: id,
          ipAddress: actor.ipAddress,
          details: { address_id: input.address_id, security_level: input.security_level },
        },
        tx
      );

      const created = await this.repo.findPickupById(id, actor.userId, tx);
      return created;
    });
  }

  async updatePickup(actor: RequestActor, id: number, input: UpdatePickupInput) {
    return this.repo.transaction(async (tx: VaultDb) => {
      const existing = await this.repo.findPickupById(id, actor.userId, tx);
      if (!existing) {
        throw new VaultError(404, "Pickup not found.");
      }

      const nextAddressId = input.address_id ?? existing.address_id;
      if (input.address_id !== undefined && input.address_id !== existing.address_id) {
        const address = await this.repo.findAddressById(input.address_id, actor.userId, tx);
        if (!address) {
          throw new VaultError(404, "Pickup address not found.");
        }
      }

      const nextWindowStart = input.window_start ?? new Date(existing.window_start).toISOString();
      const nextWindowEnd = input.window_end ?? new Date(existing.window_end).toISOString();
      if (Date.parse(nextWindowEnd) <= Date.parse(nextWindowStart)) {
        throw new VaultError(422, "window_end must be after window_start.");
      }

      await this.repo.updatePickup(
        id,
        actor.userId,
        {
          addressId: nextAddressId,
          windowStart: nextWindowStart,
          windowEnd: nextWindowEnd,
          securityLevel: input.security_level ?? existing.security_level,
          driverName: input.driver_name !== undefined ? input.driver_name : existing.driver_name,
          callsign: input.callsign !== undefined ? input.callsign : existing.callsign,
          status: input.status ?? existing.status,
        },
        tx
      );

      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "pickup.update",
          entityType: "pickup",
          entityId: id,
          ipAddress: actor.ipAddress,
          details: { updated_fields: Object.keys(input), status: input.status ?? existing.status },
        },
        tx
      );

      return this.repo.findPickupById(id, actor.userId, tx);
    });
  }

  async cancelPickup(actor: RequestActor, id: number) {
    return this.repo.transaction(async (tx: VaultDb) => {
      const existing = await this.repo.findPickupById(id, actor.userId, tx);
      if (!existing) {
        throw new VaultError(404, "Pickup not found.");
      }
      if (existing.status === "completed") {
        throw new VaultError(409, "Completed pickup cannot be cancelled.");
      }
      if (existing.status === "cancelled") {
        throw new VaultError(409, "Pickup is already cancelled.");
      }

      await this.repo.updatePickup(
        id,
        actor.userId,
        {
          addressId: existing.address_id,
          windowStart: new Date(existing.window_start).toISOString(),
          windowEnd: new Date(existing.window_end).toISOString(),
          securityLevel: existing.security_level,
          driverName: existing.driver_name,
          callsign: existing.callsign,
          status: "cancelled",
        },
        tx
      );

      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "pickup.cancel",
          entityType: "pickup",
          entityId: id,
          ipAddress: actor.ipAddress,
          details: { previous_status: existing.status },
        },
        tx
      );

      return this.repo.findPickupById(id, actor.userId, tx);
    });
  }

  // ------------------------------------------------------------------
  // Vault Documents (E-Locker)
  // ------------------------------------------------------------------
  async listDocuments(userId: number, query: ListDocumentsQuery) {
    return this.repo.listDocuments(userId, {
      docType: query.doc_type,
      verified: query.verified,
      search: query.search,
      limit: query.limit,
      offset: query.offset,
    });
  }

  async getDocument(actor: RequestActor, id: number) {
    const doc = await this.repo.findDocumentById(id, actor.userId);
    if (!doc) {
      throw new VaultError(404, "Vault document not found.");
    }
    return doc;
  }

  async createDocument(actor: RequestActor, input: CreateDocumentInput) {
    const sha256 =
      input.sha256 ?? sha256Hex(`${actor.userId}:${input.name}:${input.storage_path}:${Date.now()}`);

    return this.repo.transaction(async (tx: VaultDb) => {
      const created = await this.repo.createDocument(
        {
          userId: actor.userId,
          name: input.name,
          docType: input.doc_type ?? null,
          sizeBytes: input.size_bytes ?? null,
          sha256,
          storagePath: input.storage_path,
          isEncrypted: input.is_encrypted,
          verified: input.verified,
        },
        tx
      );

      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "vault_document.create",
          entityType: "vault_document",
          entityId: created.id,
          ipAddress: actor.ipAddress,
          details: { name: created.name, doc_type: created.doc_type },
        },
        tx
      );

      return created;
    });
  }

  async updateDocument(actor: RequestActor, id: number, input: UpdateDocumentInput) {
    return this.repo.transaction(async (tx: VaultDb) => {
      const existing = await this.repo.findDocumentById(id, actor.userId, tx);
      if (!existing) {
        throw new VaultError(404, "Vault document not found.");
      }

      const updated = await this.repo.updateDocument(
        id,
        actor.userId,
        {
          name: input.name ?? existing.name,
          docType: input.doc_type !== undefined ? input.doc_type : existing.doc_type,
          isEncrypted: input.is_encrypted ?? existing.is_encrypted,
          verified: input.verified ?? existing.verified,
        },
        tx
      );
      if (!updated) {
        throw new VaultError(404, "Vault document not found.");
      }

      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "vault_document.update",
          entityType: "vault_document",
          entityId: id,
          ipAddress: actor.ipAddress,
          details: { updated_fields: Object.keys(input), verified: updated.verified },
        },
        tx
      );

      return { ...updated, active_share_keys_count: existing.active_share_keys_count ?? 0 };
    });
  }

  async deleteDocument(actor: RequestActor, id: number): Promise<void> {
    await this.repo.transaction(async (tx: VaultDb) => {
      const deleted = await this.repo.deleteDocument(id, actor.userId, tx);
      if (deleted === 0) {
        throw new VaultError(404, "Vault document not found.");
      }

      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "vault_document.delete",
          entityType: "vault_document",
          entityId: id,
          ipAddress: actor.ipAddress,
          details: { document_id: id },
        },
        tx
      );
    });
  }

  // ------------------------------------------------------------------
  // Ephemeral Share Keys
  // ------------------------------------------------------------------
  async createShareKey(actor: RequestActor, documentId: number, input: CreateShareKeyInput) {
    return this.repo.transaction(async (tx: VaultDb) => {
      const doc = await this.repo.findDocumentById(documentId, actor.userId, tx);
      if (!doc) {
        throw new VaultError(404, "Vault document not found.");
      }

      const rawKey = crypto.randomBytes(32).toString("hex");
      const keyHash = sha256Hex(rawKey);
      const expiresAt = new Date(Date.now() + input.expires_in_minutes * 60_000).toISOString();

      const created = await this.repo.createShareKey(
        {
          documentId,
          keyHash,
          expiresAt,
          createdBy: actor.userId,
        },
        tx
      );

      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "document_share_key.create",
          entityType: "vault_document",
          entityId: documentId,
          ipAddress: actor.ipAddress,
          details: { share_key_id: created.id, expires_in_minutes: input.expires_in_minutes },
        },
        tx
      );

      return {
        id: created.id,
        document_id: created.document_id,
        ephemeral_key: rawKey,
        expires_at: created.expires_at,
        created_at: created.created_at,
        note: "Store this ephemeral_key securely; it is shown only once.",
      };
    });
  }

  async listShareKeys(actor: RequestActor, documentId: number) {
    const doc = await this.repo.findDocumentById(documentId, actor.userId);
    if (!doc) {
      throw new VaultError(404, "Vault document not found.");
    }
    const rows = await this.repo.listShareKeys(documentId);
    return rows.map(toShareKeyView);
  }

  async revokeShareKey(actor: RequestActor, documentId: number, keyId: number): Promise<void> {
    await this.repo.transaction(async (tx: VaultDb) => {
      const doc = await this.repo.findDocumentById(documentId, actor.userId, tx);
      if (!doc) {
        throw new VaultError(404, "Vault document not found.");
      }
      const deleted = await this.repo.deleteShareKey(keyId, documentId, tx);
      if (deleted === 0) {
        throw new VaultError(404, "Share key not found.");
      }

      await this.repo.writeAuditLog(
        {
          actorId: actor.userId,
          actorRole: actor.role,
          action: "document_share_key.revoke",
          entityType: "vault_document",
          entityId: documentId,
          ipAddress: actor.ipAddress,
          details: { share_key_id: keyId },
        },
        tx
      );
    });
  }

  async verifyShareKey(ephemeralKey: string, ipAddress: string | null) {
    const keyHash = sha256Hex(ephemeralKey);

    return this.repo.transaction(async (tx: VaultDb) => {
      const row = await this.repo.findShareKeyByHash(keyHash, tx);
      if (!row) {
        throw new VaultError(404, "Invalid ephemeral share key.");
      }
      if (row.used_at) {
        throw new VaultError(410, "This ephemeral share key has already been used.");
      }
      if (new Date(row.expires_at).getTime() <= Date.now()) {
        throw new VaultError(410, "This ephemeral share key has expired.");
      }

      const usedAt = await this.repo.consumeShareKey(row.key_id, tx);
      if (!usedAt) {
        throw new VaultError(410, "This ephemeral share key is no longer valid.");
      }

      await this.repo.writeAuditLog(
        {
          actorId: null,
          actorRole: "ephemeral_key",
          action: "document_share_key.redeem",
          entityType: "vault_document",
          entityId: row.document_id,
          ipAddress,
          details: { share_key_id: row.key_id },
        },
        tx
      );

      return {
        document: {
          id: row.document_id,
          name: row.name,
          doc_type: row.doc_type,
          size_bytes: row.size_bytes,
          sha256: row.sha256,
          storage_path: row.storage_path,
          is_encrypted: row.is_encrypted,
          verified: row.verified,
          created_at: row.created_at,
        },
        verified_at: usedAt,
      };
    });
  }
}

export const vaultService = new VaultService();
