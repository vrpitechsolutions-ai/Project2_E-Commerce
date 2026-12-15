import { z } from "zod";

export const registerSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  password: z.string().min(1),
});

export const ssoLoginSchema = z.object({
  provider: z.enum(["google", "apple"]),
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  full_name: z.string().trim().min(2).max(120).default("Sovereign Patron"),
});

export const refreshTokenSchema = z.object({
  refresh_token: z.string().min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SsoLoginInput = z.infer<typeof ssoLoginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
}

export interface UserSummary {
  id: string;
  full_name: string;
  email: string;
  role: string;
}
