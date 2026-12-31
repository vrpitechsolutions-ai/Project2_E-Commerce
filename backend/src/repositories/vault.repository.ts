import { prisma } from "../config/database.config";

export type VaultDb = {
  $queryRaw<T = unknown>(sql: TemplateStringsArray, ...values: unknown[]): Promise<T>;
  $executeRaw(sql: TemplateStringsArray, ...values: unknown[]): Promise<number>;
  $transaction<T>(work: (tx: VaultDb) => Promise<T>): Promise<T>;
};

const defaultDb: VaultDb = prisma as unknown as VaultDb;

export interface ConsignmentRow {
  id: number;
  tracking_no: string;
  user_id: number;
  item_name: string;
  category: string;
  declared_value_paise: string;
  status: string;
  escort: string | null;
  destination: string | null;
  depository: string | null;
  assay_purity: string | null;
  insurer: string | null;
  custody_id: string | null;
  provenance_hash: string | null;
  created_at: Date;
}

export interface ConsignmentEventRow {
  id: number;
  consignment_id: number;
  step_no: number;
  title: string;
  location: string | null;
  status: string;
  event_at: Date | null;
  hash: string | null;
  latitude: number | null;
  longitude: number | null;
}

export interface AddressRow {
  id: number;
  user_id: number;
  label: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  postal_code: string | null;
  country: string;
  is_default: boolean;
  created_at: Date;
}

export interface PickupRow {
  id: number;
  user_id: number;
  address_id: number;
  window_start: Date;
  window_end: Date;
  security_level: string | null;
  driver_name: string | null;
  callsign: string | null;
  status: string;
  created_at: Date;
  address_label: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  postal_code: string | null;
  country: string;
}

export interface VaultDocumentRow {
  id: number;
  user_id: number;
  name: string;
  doc_type: string | null;
  size_bytes: string | null;
  sha256: string | null;
  storage_path: string;
  is_encrypted: boolean;
  verified: boolean;
  created_at: Date;
  active_share_keys_count?: number;
}

export interface ShareKeyRow {
  id: number;
  document_id: number;
  expires_at: Date;
  used_at: Date | null;
  created_by: number | null;
  created_at: Date;
}

export interface ShareKeyVerifyRow {
  key_id: number;
  expires_at: Date;
  used_at: Date | null;
  document_id: number;
  name: string;
  doc_type: string | null;
  size_bytes: string | null;
  sha256: string | null;
  storage_path: string;
  is_encrypted: boolean;
  verified: boolean;
  created_at: Date;
}

export interface AuditLogInput {
  actorId: number | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  entityId: number | null;
  ipAddress: string | null;
  details: Record<string, unknown>;
}

export class VaultRepository {
  constructor(private readonly db: VaultDb = defaultDb) {}

  transaction<T>(work: (tx: VaultDb) => Promise<T>): Promise<T> {
    return this.db.$transaction(work);
  }

  // ------------------------------------------------------------------
  // Summary
  // ------------------------------------------------------------------
  async getConsignmentSummary(userId: number) {
    const [row] = await this.db.$queryRaw<
      Array<{
        total: number;
        in_inspection: number;
        vault_secured: number;
        in_transit: number;
        delivered: number;
        total_declared_value_paise: string;
      }>
    >`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'in_inspection')::int AS in_inspection,
        COUNT(*) FILTER (WHERE status = 'vault_secured')::int AS vault_secured,
        COUNT(*) FILTER (WHERE status = 'in_transit')::int AS in_transit,
        COUNT(*) FILTER (WHERE status = 'delivered')::int AS delivered,
        COALESCE(SUM(declared_value_paise), 0)::text AS total_declared_value_paise
      FROM consignments
      WHERE user_id = ${userId}::int
    `;
    return row;
  }

  async getPickupSummary(userId: number) {
    const [row] = await this.db.$queryRaw<
      Array<{
        total: number;
        scheduled: number;
        dispatched: number;
        completed: number;
        cancelled: number;
      }>
    >`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'scheduled')::int AS scheduled,
        COUNT(*) FILTER (WHERE status = 'dispatched')::int AS dispatched,
        COUNT(*) FILTER (WHERE status = 'completed')::int AS completed,
        COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled
      FROM pickups
      WHERE user_id = ${userId}::int
    `;
    return row;
  }

  async getDocumentSummary(userId: number) {
    const [row] = await this.db.$queryRaw<
      Array<{
        total: number;
        verified_count: number;
        encrypted_count: number;
        total_size_bytes: string;
      }>
    >`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE verified = TRUE)::int AS verified_count,
        COUNT(*) FILTER (WHERE is_encrypted = TRUE)::int AS encrypted_count,
        COALESCE(SUM(size_bytes), 0)::text AS total_size_bytes
      FROM vault_documents
      WHERE user_id = ${userId}::int
    `;
    return row;
  }

  async getActiveShareKeyCount(userId: number): Promise<number> {
    const [row] = await this.db.$queryRaw<Array<{ active_count: number }>>`
      SELECT COUNT(*)::int AS active_count
      FROM document_share_keys k
      INNER JOIN vault_documents d ON d.id = k.document_id
      WHERE d.user_id = ${userId}::int
        AND k.used_at IS NULL
        AND k.expires_at > now()
    `;
    return row?.active_count ?? 0;
  }

  // ------------------------------------------------------------------
  // Consignments & Consignment Events
  // ------------------------------------------------------------------
  async listConsignments(
    userId: number,
    filter: { status?: string; category?: string; search?: string; limit: number; offset: number }
  ): Promise<ConsignmentRow[]> {
    const status = filter.status ?? null;
    const category = filter.category ?? null;
    const search = filter.search ? `%${filter.search}%` : null;

    return this.db.$queryRaw<ConsignmentRow[]>`
      SELECT
        id, tracking_no, user_id, item_name, category,
        declared_value_paise::text AS declared_value_paise,
        status, escort, destination, depository, assay_purity,
        insurer, custody_id, provenance_hash, created_at
      FROM consignments
      WHERE user_id = ${userId}::int
        AND (${status}::text IS NULL OR status = ${status})
        AND (${category}::text IS NULL OR category = ${category})
        AND (
          ${search}::text IS NULL
          OR tracking_no ILIKE ${search}
          OR item_name ILIKE ${search}
          OR COALESCE(custody_id, '') ILIKE ${search}
          OR COALESCE(depository, '') ILIKE ${search}
        )
      ORDER BY created_at DESC, id DESC
      LIMIT ${filter.limit}::int
      OFFSET ${filter.offset}::int
    `;
  }

  async findConsignmentById(id: number, userId: number, db: VaultDb = this.db): Promise<ConsignmentRow | null> {
    const [row] = await db.$queryRaw<ConsignmentRow[]>`
      SELECT
        id, tracking_no, user_id, item_name, category,
        declared_value_paise::text AS declared_value_paise,
        status, escort, destination, depository, assay_purity,
        insurer, custody_id, provenance_hash, created_at
      FROM consignments
      WHERE id = ${id}::int AND user_id = ${userId}::int
      LIMIT 1
    `;
    return row ?? null;
  }

  async findConsignmentByTrackingNo(trackingNo: string, db: VaultDb = this.db): Promise<ConsignmentRow | null> {
    const [row] = await db.$queryRaw<ConsignmentRow[]>`
      SELECT
        id, tracking_no, user_id, item_name, category,
        declared_value_paise::text AS declared_value_paise,
        status, escort, destination, depository, assay_purity,
        insurer, custody_id, provenance_hash, created_at
      FROM consignments
      WHERE tracking_no = ${trackingNo}
      LIMIT 1
    `;
    return row ?? null;
  }

  async createConsignment(
    params: {
      trackingNo: string;
      userId: number;
      itemName: string;
      category: string;
      declaredValuePaise: string;
      status: string;
      escort: string | null;
      destination: string | null;
      depository: string | null;
      assayPurity: string | null;
      insurer: string | null;
      custodyId: string | null;
      provenanceHash: string;
    },
    db: VaultDb = this.db
  ): Promise<ConsignmentRow> {
    const [row] = await db.$queryRaw<ConsignmentRow[]>`
      INSERT INTO consignments (
        tracking_no, user_id, item_name, category, declared_value_paise,
        status, escort, destination, depository, assay_purity,
        insurer, custody_id, provenance_hash
      )
      VALUES (
        ${params.trackingNo}, ${params.userId}::int, ${params.itemName}, ${params.category},
        ${params.declaredValuePaise}::bigint, ${params.status}, ${params.escort},
        ${params.destination}, ${params.depository}, ${params.assayPurity},
        ${params.insurer}, ${params.custodyId}, ${params.provenanceHash}
      )
      RETURNING
        id, tracking_no, user_id, item_name, category,
        declared_value_paise::text AS declared_value_paise,
        status, escort, destination, depository, assay_purity,
        insurer, custody_id, provenance_hash, created_at
    `;
    return row;
  }

  async updateConsignment(
    id: number,
    userId: number,
    params: {
      itemName: string;
      category: string;
      declaredValuePaise: string;
      status: string;
      escort: string | null;
      destination: string | null;
      depository: string | null;
      assayPurity: string | null;
      insurer: string | null;
      custodyId: string | null;
    },
    db: VaultDb = this.db
  ): Promise<ConsignmentRow | null> {
    const [row] = await db.$queryRaw<ConsignmentRow[]>`
      UPDATE consignments
      SET
        item_name = ${params.itemName},
        category = ${params.category},
        declared_value_paise = ${params.declaredValuePaise}::bigint,
        status = ${params.status},
        escort = ${params.escort},
        destination = ${params.destination},
        depository = ${params.depository},
        assay_purity = ${params.assayPurity},
        insurer = ${params.insurer},
        custody_id = ${params.custodyId}
      WHERE id = ${id}::int AND user_id = ${userId}::int
      RETURNING
        id, tracking_no, user_id, item_name, category,
        declared_value_paise::text AS declared_value_paise,
        status, escort, destination, depository, assay_purity,
        insurer, custody_id, provenance_hash, created_at
    `;
    return row ?? null;
  }

  async deleteConsignment(id: number, userId: number, db: VaultDb = this.db): Promise<number> {
    return db.$executeRaw`
      DELETE FROM consignments
      WHERE id = ${id}::int AND user_id = ${userId}::int
    `;
  }

  async listConsignmentEvents(consignmentId: number, db: VaultDb = this.db): Promise<ConsignmentEventRow[]> {
    return db.$queryRaw<ConsignmentEventRow[]>`
      SELECT
        id, consignment_id, step_no, title, location,
        status, event_at, hash, latitude, longitude
      FROM consignment_events
      WHERE consignment_id = ${consignmentId}::int
      ORDER BY step_no ASC
    `;
  }

  async findConsignmentEvent(
    consignmentId: number,
    stepNo: number,
    db: VaultDb = this.db
  ): Promise<ConsignmentEventRow | null> {
    const [row] = await db.$queryRaw<ConsignmentEventRow[]>`
      SELECT
        id, consignment_id, step_no, title, location,
        status, event_at, hash, latitude, longitude
      FROM consignment_events
      WHERE consignment_id = ${consignmentId}::int AND step_no = ${stepNo}::int
      LIMIT 1
    `;
    return row ?? null;
  }

  async upsertConsignmentEvent(
    params: {
      consignmentId: number;
      stepNo: number;
      title: string;
      location: string | null;
      status: string;
      eventAt: string | null;
      hash: string | null;
      latitude: number | null;
      longitude: number | null;
    },
    db: VaultDb = this.db
  ): Promise<ConsignmentEventRow> {
    const [row] = await db.$queryRaw<ConsignmentEventRow[]>`
      INSERT INTO consignment_events (
        consignment_id, step_no, title, location, status,
        event_at, hash, latitude, longitude
      )
      VALUES (
        ${params.consignmentId}::int, ${params.stepNo}::int, ${params.title},
        ${params.location}, ${params.status},
        ${params.eventAt}::timestamptz, ${params.hash},
        ${params.latitude}::double precision, ${params.longitude}::double precision
      )
      ON CONFLICT (consignment_id, step_no) DO UPDATE SET
        title = EXCLUDED.title,
        location = EXCLUDED.location,
        status = EXCLUDED.status,
        event_at = EXCLUDED.event_at,
        hash = EXCLUDED.hash,
        latitude = EXCLUDED.latitude,
        longitude = EXCLUDED.longitude
      RETURNING
        id, consignment_id, step_no, title, location,
        status, event_at, hash, latitude, longitude
    `;
    return row;
  }

  // ------------------------------------------------------------------
  // Addresses (used by Pickups)
  // ------------------------------------------------------------------
  async listAddresses(userId: number): Promise<AddressRow[]> {
    return this.db.$queryRaw<AddressRow[]>`
      SELECT
        id, user_id, label, line1, line2, city, state,
        postal_code, country, is_default, created_at
      FROM addresses
      WHERE user_id = ${userId}::int
      ORDER BY is_default DESC, created_at DESC
    `;
  }

  async findAddressById(id: number, userId: number, db: VaultDb = this.db): Promise<AddressRow | null> {
    const [row] = await db.$queryRaw<AddressRow[]>`
      SELECT
        id, user_id, label, line1, line2, city, state,
        postal_code, country, is_default, created_at
      FROM addresses
      WHERE id = ${id}::int AND user_id = ${userId}::int
      LIMIT 1
    `;
    return row ?? null;
  }

  async clearDefaultAddress(userId: number, db: VaultDb = this.db): Promise<number> {
    return db.$executeRaw`
      UPDATE addresses SET is_default = FALSE WHERE user_id = ${userId}::int
    `;
  }

  async createAddress(
    params: {
      userId: number;
      label: string;
      line1: string;
      line2: string | null;
      city: string;
      state: string | null;
      postalCode: string | null;
      country: string;
      isDefault: boolean;
    },
    db: VaultDb = this.db
  ): Promise<AddressRow> {
    const [row] = await db.$queryRaw<AddressRow[]>`
      INSERT INTO addresses (
        user_id, label, line1, line2, city, state, postal_code, country, is_default
      )
      VALUES (
        ${params.userId}::int, ${params.label}, ${params.line1}, ${params.line2},
        ${params.city}, ${params.state}, ${params.postalCode}, ${params.country}, ${params.isDefault}
      )
      RETURNING
        id, user_id, label, line1, line2, city, state,
        postal_code, country, is_default, created_at
    `;
    return row;
  }

  // ------------------------------------------------------------------
  // Pickups
  // ------------------------------------------------------------------
  async listPickups(
    userId: number,
    filter: { status?: string; limit: number; offset: number }
  ): Promise<PickupRow[]> {
    const status = filter.status ?? null;
    return this.db.$queryRaw<PickupRow[]>`
      SELECT
        p.id, p.user_id, p.address_id, p.window_start, p.window_end,
        p.security_level, p.driver_name, p.callsign, p.status, p.created_at,
        a.label AS address_label, a.line1, a.line2, a.city, a.state, a.postal_code, a.country
      FROM pickups p
      INNER JOIN addresses a ON a.id = p.address_id
      WHERE p.user_id = ${userId}::int
        AND (${status}::text IS NULL OR p.status = ${status})
      ORDER BY p.window_start DESC, p.id DESC
      LIMIT ${filter.limit}::int
      OFFSET ${filter.offset}::int
    `;
  }

  async findPickupById(id: number, userId: number, db: VaultDb = this.db): Promise<PickupRow | null> {
    const [row] = await db.$queryRaw<PickupRow[]>`
      SELECT
        p.id, p.user_id, p.address_id, p.window_start, p.window_end,
        p.security_level, p.driver_name, p.callsign, p.status, p.created_at,
        a.label AS address_label, a.line1, a.line2, a.city, a.state, a.postal_code, a.country
      FROM pickups p
      INNER JOIN addresses a ON a.id = p.address_id
      WHERE p.id = ${id}::int AND p.user_id = ${userId}::int
      LIMIT 1
    `;
    return row ?? null;
  }

  async createPickup(
    params: {
      userId: number;
      addressId: number;
      windowStart: string;
      windowEnd: string;
      securityLevel: string;
      driverName: string | null;
      callsign: string | null;
    },
    db: VaultDb = this.db
  ): Promise<{ id: number }> {
    const [row] = await db.$queryRaw<Array<{ id: number }>>`
      INSERT INTO pickups (
        user_id, address_id, window_start, window_end,
        security_level, driver_name, callsign, status
      )
      VALUES (
        ${params.userId}::int, ${params.addressId}::int,
        ${params.windowStart}::timestamptz, ${params.windowEnd}::timestamptz,
        ${params.securityLevel}, ${params.driverName}, ${params.callsign}, 'scheduled'
      )
      RETURNING id
    `;
    return row;
  }

  async updatePickup(
    id: number,
    userId: number,
    params: {
      addressId: number;
      windowStart: string;
      windowEnd: string;
      securityLevel: string | null;
      driverName: string | null;
      callsign: string | null;
      status: string;
    },
    db: VaultDb = this.db
  ): Promise<number> {
    return db.$executeRaw`
      UPDATE pickups
      SET
        address_id = ${params.addressId}::int,
        window_start = ${params.windowStart}::timestamptz,
        window_end = ${params.windowEnd}::timestamptz,
        security_level = ${params.securityLevel},
        driver_name = ${params.driverName},
        callsign = ${params.callsign},
        status = ${params.status}
      WHERE id = ${id}::int AND user_id = ${userId}::int
    `;
  }

  // ------------------------------------------------------------------
  // Vault Documents
  // ------------------------------------------------------------------
  async listDocuments(
    userId: number,
    filter: { docType?: string; verified?: boolean; search?: string; limit: number; offset: number }
  ): Promise<VaultDocumentRow[]> {
    const docType = filter.docType ?? null;
    const verified = filter.verified ?? null;
    const search = filter.search ? `%${filter.search}%` : null;

    return this.db.$queryRaw<VaultDocumentRow[]>`
      SELECT
        d.id, d.user_id, d.name, d.doc_type,
        d.size_bytes::text AS size_bytes,
        d.sha256, d.storage_path, d.is_encrypted, d.verified, d.created_at,
        (
          SELECT COUNT(*)::int
          FROM document_share_keys k
          WHERE k.document_id = d.id AND k.used_at IS NULL AND k.expires_at > now()
        ) AS active_share_keys_count
      FROM vault_documents d
      WHERE d.user_id = ${userId}::int
        AND (${docType}::text IS NULL OR d.doc_type = ${docType})
        AND (${verified}::boolean IS NULL OR d.verified = ${verified})
        AND (
          ${search}::text IS NULL
          OR d.name ILIKE ${search}
          OR COALESCE(d.doc_type, '') ILIKE ${search}
        )
      ORDER BY d.created_at DESC, d.id DESC
      LIMIT ${filter.limit}::int
      OFFSET ${filter.offset}::int
    `;
  }

  async findDocumentById(id: number, userId: number, db: VaultDb = this.db): Promise<VaultDocumentRow | null> {
    const [row] = await db.$queryRaw<VaultDocumentRow[]>`
      SELECT
        d.id, d.user_id, d.name, d.doc_type,
        d.size_bytes::text AS size_bytes,
        d.sha256, d.storage_path, d.is_encrypted, d.verified, d.created_at,
        (
          SELECT COUNT(*)::int
          FROM document_share_keys k
          WHERE k.document_id = d.id AND k.used_at IS NULL AND k.expires_at > now()
        ) AS active_share_keys_count
      FROM vault_documents d
      WHERE d.id = ${id}::int AND d.user_id = ${userId}::int
      LIMIT 1
    `;
    return row ?? null;
  }

  async createDocument(
    params: {
      userId: number;
      name: string;
      docType: string | null;
      sizeBytes: string | null;
      sha256: string;
      storagePath: string;
      isEncrypted: boolean;
      verified: boolean;
    },
    db: VaultDb = this.db
  ): Promise<VaultDocumentRow> {
    const [row] = await db.$queryRaw<VaultDocumentRow[]>`
      INSERT INTO vault_documents (
        user_id, name, doc_type, size_bytes, sha256,
        storage_path, is_encrypted, verified
      )
      VALUES (
        ${params.userId}::int, ${params.name}, ${params.docType},
        ${params.sizeBytes}::bigint, ${params.sha256},
        ${params.storagePath}, ${params.isEncrypted}, ${params.verified}
      )
      RETURNING
        id, user_id, name, doc_type,
        size_bytes::text AS size_bytes,
        sha256, storage_path, is_encrypted, verified, created_at
    `;
    return { ...row, active_share_keys_count: 0 };
  }

  async updateDocument(
    id: number,
    userId: number,
    params: {
      name: string;
      docType: string | null;
      isEncrypted: boolean;
      verified: boolean;
    },
    db: VaultDb = this.db
  ): Promise<VaultDocumentRow | null> {
    const [row] = await db.$queryRaw<VaultDocumentRow[]>`
      UPDATE vault_documents
      SET
        name = ${params.name},
        doc_type = ${params.docType},
        is_encrypted = ${params.isEncrypted},
        verified = ${params.verified}
      WHERE id = ${id}::int AND user_id = ${userId}::int
      RETURNING
        id, user_id, name, doc_type,
        size_bytes::text AS size_bytes,
        sha256, storage_path, is_encrypted, verified, created_at
    `;
    return row ?? null;
  }

  async deleteDocument(id: number, userId: number, db: VaultDb = this.db): Promise<number> {
    return db.$executeRaw`
      DELETE FROM vault_documents
      WHERE id = ${id}::int AND user_id = ${userId}::int
    `;
  }

  // ------------------------------------------------------------------
  // Ephemeral Document Share Keys
  // ------------------------------------------------------------------
  async createShareKey(
    params: {
      documentId: number;
      keyHash: string;
      expiresAt: string;
      createdBy: number;
    },
    db: VaultDb = this.db
  ): Promise<ShareKeyRow> {
    const [row] = await db.$queryRaw<ShareKeyRow[]>`
      INSERT INTO document_share_keys (document_id, key_hash, expires_at, created_by)
      VALUES (
        ${params.documentId}::int, ${params.keyHash},
        ${params.expiresAt}::timestamptz, ${params.createdBy}::int
      )
      RETURNING id, document_id, expires_at, used_at, created_by, created_at
    `;
    return row;
  }

  async listShareKeys(documentId: number): Promise<ShareKeyRow[]> {
    return this.db.$queryRaw<ShareKeyRow[]>`
      SELECT id, document_id, expires_at, used_at, created_by, created_at
      FROM document_share_keys
      WHERE document_id = ${documentId}::int
      ORDER BY created_at DESC
    `;
  }

  async deleteShareKey(keyId: number, documentId: number, db: VaultDb = this.db): Promise<number> {
    return db.$executeRaw`
      DELETE FROM document_share_keys
      WHERE id = ${keyId}::int AND document_id = ${documentId}::int
    `;
  }

  async findShareKeyByHash(keyHash: string, db: VaultDb = this.db): Promise<ShareKeyVerifyRow | null> {
    const [row] = await db.$queryRaw<ShareKeyVerifyRow[]>`
      SELECT
        k.id AS key_id, k.expires_at, k.used_at,
        d.id AS document_id, d.name, d.doc_type,
        d.size_bytes::text AS size_bytes,
        d.sha256, d.storage_path, d.is_encrypted, d.verified, d.created_at
      FROM document_share_keys k
      INNER JOIN vault_documents d ON d.id = k.document_id
      WHERE k.key_hash = ${keyHash}
      LIMIT 1
    `;
    return row ?? null;
  }

  async consumeShareKey(keyId: number, db: VaultDb = this.db): Promise<Date | null> {
    const [row] = await db.$queryRaw<Array<{ used_at: Date }>>`
      UPDATE document_share_keys
      SET used_at = now()
      WHERE id = ${keyId}::int
        AND used_at IS NULL
        AND expires_at > now()
      RETURNING used_at
    `;
    return row?.used_at ?? null;
  }

  // ------------------------------------------------------------------
  // Audit Logs (database/schema.sql audit_logs table)
  // ------------------------------------------------------------------
  async writeAuditLog(input: AuditLogInput, db: VaultDb = this.db): Promise<void> {
    await db.$executeRaw`
      INSERT INTO audit_logs (actor_id, actor_role, action, entity_type, entity_id, ip_address, details_json)
      VALUES (
        ${input.actorId}::int,
        ${input.actorRole},
        ${input.action},
        ${input.entityType},
        ${input.entityId}::int,
        ${input.ipAddress},
        ${JSON.stringify(input.details)}::jsonb
      )
    `;
  }
}

export const vaultRepository = new VaultRepository();
