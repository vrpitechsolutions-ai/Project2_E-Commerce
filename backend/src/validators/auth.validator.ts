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
  id_token: z.string().trim().min(1),
});

export const refreshTokenSchema = z.object({
  refresh_token: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
});

export const resetValidateSchema = z.object({
  token: z.string().trim().min(10).max(256),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(10).max(256),
    new_password: z.string().min(8).max(128),
    confirm_password: z.string().min(8).max(128),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords do not match.",
    path: ["confirm_password"],
  });

export const otpSendSchema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  purpose: z.enum(["login", "register", "reset_password"]).default("login"),
});

export const otpVerifySchema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  purpose: z.enum(["login", "register", "reset_password"]).default("login"),
  code: z.string().trim().regex(/^\d{6}$/, "OTP must be 6 digits."),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SsoLoginInput = z.infer<typeof ssoLoginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetValidateInput = z.infer<typeof resetValidateSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type OtpSendInput = z.infer<typeof otpSendSchema>;
export type OtpVerifyInput = z.infer<typeof otpVerifySchema>;

export interface TokenResponse {
  message: string;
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
