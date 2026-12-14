import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required.").max(128),
});

export const otpRequestSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const otpVerifySchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "OTP must be a 6-digit code."),
});

export const passwordResetConfirmSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  reset_token: z.string().trim().min(6).max(64),
  new_password: z.string().min(8).max(128),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type OtpRequestValues = z.infer<typeof otpRequestSchema>;
export type OtpVerifyValues = z.infer<typeof otpVerifySchema>;
export type PasswordResetConfirmValues = z.infer<typeof passwordResetConfirmSchema>;
