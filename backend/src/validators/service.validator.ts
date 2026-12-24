
import { z } from "zod";

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
  displayName: z.string().min(2).max(100).nullable().optional(),
  title: z.string().max(100).nullable().optional(),
  phone: z.string().min(7).max(20).nullable().optional()
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one profile field is required" }
);

export const updateCredentialsSchema = z.object({
  email: z.string().email().nullable().optional(),
  phone: z.string().min(7).max(20).nullable().optional()
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one credential field is required" }
);

export type UpdateProfileData = z.infer<typeof updateProfileSchema>;
export type UpdateCredentialsData = z.infer<typeof updateCredentialsSchema>;
