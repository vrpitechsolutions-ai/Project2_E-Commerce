import { z } from "zod";

const isoDateTime = z
  .string()
  .trim()
  .refine(
    (value) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/.test(value) && !Number.isNaN(Date.parse(value)),
    "Use a valid ISO-8601 date-time string (e.g. 2026-12-31T10:00:00Z)"
  )
  .transform((value) => new Date(value).toISOString());

const safeStoragePath = z
  .string()
  .trim()
  .min(1, "storage_path is required")
  .max(500)
  .refine((value) => !value.includes("..") && !value.includes("\\"), "storage_path must not contain '..' or backslashes");

const optionalNonNegativeBigIntString = z
  .union([
    z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).transform(String),
    z.string().trim().regex(/^\d+$/, "Must be a non-negative integer amount"),
  ])
  .optional();

const positiveBigIntString = z.union([
  z.number().int().positive().max(Number.MAX_SAFE_INTEGER).transform(String),
  z.string().trim().regex(/^[1-9]\d*$/, "Must be a positive integer amount in paise"),
]);

export const idParamSchema = z
  .string()
  .regex(/^[1-9]\d{0,8}$/, "Invalid numeric id")
  .transform(Number);

export const stepNoParamSchema = z
  .string()
  .regex(/^[1-9]\d{0,2}$/, "Invalid step number")
  .transform(Number);

export const consignmentCategoryEnum = z.enum(["horology", "art", "bullion", "document", "other"]);
export const consignmentStatusEnum = z.enum(["in_inspection", "vault_secured", "in_transit", "delivered"]);
export const consignmentEventStatusEnum = z.enum(["done", "active", "pending"]);
export const pickupStatusEnum = z.enum(["scheduled", "dispatched", "completed", "cancelled"]);

export const listConsignmentsQuerySchema = z.object({
  status: consignmentStatusEnum.optional(),
  category: consignmentCategoryEnum.optional(),
  search: z.string().trim().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const createConsignmentSchema = z.object({
  tracking_no: z.string().trim().min(3).max(64).optional(),
  item_name: z.string().trim().min(2).max(200),
  category: consignmentCategoryEnum,
  declared_value_paise: positiveBigIntString,
  status: consignmentStatusEnum.default("in_inspection"),
  escort: z.string().trim().max(150).optional(),
  destination: z.string().trim().max(200).optional(),
  depository: z.string().trim().max(200).optional(),
  assay_purity: z.string().trim().max(100).optional(),
  insurer: z.string().trim().max(150).optional(),
  custody_id: z.string().trim().max(100).optional(),
  provenance_hash: z.string().trim().max(128).optional(),
});

export const updateConsignmentSchema = z
  .object({
    item_name: z.string().trim().min(2).max(200).optional(),
    category: consignmentCategoryEnum.optional(),
    declared_value_paise: positiveBigIntString.optional(),
    status: consignmentStatusEnum.optional(),
    escort: z.string().trim().max(150).nullable().optional(),
    destination: z.string().trim().max(200).nullable().optional(),
    depository: z.string().trim().max(200).nullable().optional(),
    assay_purity: z.string().trim().max(100).nullable().optional(),
    insurer: z.string().trim().max(150).nullable().optional(),
    custody_id: z.string().trim().max(100).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, "At least one field must be provided for update");

export const upsertConsignmentEventSchema = z.object({
  step_no: z.number().int().min(1).max(20),
  title: z.string().trim().min(2).max(150),
  location: z.string().trim().max(200).nullable().optional(),
  status: consignmentEventStatusEnum.default("pending"),
  event_at: isoDateTime.nullable().optional(),
  hash: z.string().trim().max(128).nullable().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
});

export const updateConsignmentEventSchema = z
  .object({
    title: z.string().trim().min(2).max(150).optional(),
    location: z.string().trim().max(200).nullable().optional(),
    status: consignmentEventStatusEnum.optional(),
    event_at: isoDateTime.nullable().optional(),
    hash: z.string().trim().max(128).nullable().optional(),
    latitude: z.number().min(-90).max(90).nullable().optional(),
    longitude: z.number().min(-180).max(180).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, "At least one field must be provided for update");

export const createAddressSchema = z.object({
  label: z.string().trim().min(1).max(80).default("Residence"),
  line1: z.string().trim().min(2).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().max(100).optional(),
  postal_code: z.string().trim().max(20).optional(),
  country: z.string().trim().min(2).max(100).default("India"),
  is_default: z.boolean().default(false),
});

export const listPickupsQuerySchema = z.object({
  status: pickupStatusEnum.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const createPickupSchema = z
  .object({
    address_id: z.number().int().positive(),
    window_start: isoDateTime,
    window_end: isoDateTime,
    security_level: z.string().trim().min(2).max(80).default("armored_dual_biometric"),
    driver_name: z.string().trim().max(120).optional(),
    callsign: z.string().trim().max(40).optional(),
  })
  .refine(
    (data) => Date.parse(data.window_end) > Date.parse(data.window_start),
    { message: "window_end must be after window_start", path: ["window_end"] }
  );

export const updatePickupSchema = z
  .object({
    address_id: z.number().int().positive().optional(),
    window_start: isoDateTime.optional(),
    window_end: isoDateTime.optional(),
    security_level: z.string().trim().min(2).max(80).optional(),
    driver_name: z.string().trim().max(120).nullable().optional(),
    callsign: z.string().trim().max(40).nullable().optional(),
    status: pickupStatusEnum.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, "At least one field must be provided for update");

export const listDocumentsQuerySchema = z.object({
  doc_type: z.string().trim().max(60).optional(),
  verified: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  search: z.string().trim().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const createDocumentSchema = z.object({
  name: z.string().trim().min(1).max(255),
  doc_type: z.string().trim().min(1).max(60).optional(),
  size_bytes: optionalNonNegativeBigIntString,
  sha256: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-f0-9]{64}$/, "sha256 must be a 64-character hex string")
    .optional(),
  storage_path: safeStoragePath,
  is_encrypted: z.boolean().default(true),
  verified: z.boolean().default(false),
});

export const updateDocumentSchema = z
  .object({
    name: z.string().trim().min(1).max(255).optional(),
    doc_type: z.string().trim().min(1).max(60).nullable().optional(),
    is_encrypted: z.boolean().optional(),
    verified: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, "At least one field must be provided for update");

export const createShareKeySchema = z.object({
  expires_in_minutes: z.number().int().min(1).max(10080).default(60),
});

export const verifyShareKeySchema = z.object({
  ephemeral_key: z.string().trim().min(16).max(256),
});

export type ListConsignmentsQuery = z.infer<typeof listConsignmentsQuerySchema>;
export type CreateConsignmentInput = z.infer<typeof createConsignmentSchema>;
export type UpdateConsignmentInput = z.infer<typeof updateConsignmentSchema>;
export type UpsertConsignmentEventInput = z.infer<typeof upsertConsignmentEventSchema>;
export type UpdateConsignmentEventInput = z.infer<typeof updateConsignmentEventSchema>;
export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type ListPickupsQuery = z.infer<typeof listPickupsQuerySchema>;
export type CreatePickupInput = z.infer<typeof createPickupSchema>;
export type UpdatePickupInput = z.infer<typeof updatePickupSchema>;
export type ListDocumentsQuery = z.infer<typeof listDocumentsQuerySchema>;
export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>;
export type CreateShareKeyInput = z.infer<typeof createShareKeySchema>;
export type VerifyShareKeyInput = z.infer<typeof verifyShareKeySchema>;
