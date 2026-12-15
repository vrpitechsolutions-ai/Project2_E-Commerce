import { z } from "zod";
import { identifierMessage, toIdentifier } from "../../../utils/validators";

const identifier = z
  .object({
    method: z.enum(["mobile", "email"]),
    countryCode: z.string(),
    value: z.string(),
  })
  .superRefine((v, ctx) => {
    if (!toIdentifier(v)) ctx.addIssue({ code: "custom", message: identifierMessage(v) });
  });

const specialCharRegex = /[^A-Za-z0-9]/;
const numberRegex = /[0-9]/;
export const loginSchema = z.object({
  identifier,
  password: z.string().min(1, "Enter your password."),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your full name."),
    identifier,
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(numberRegex, "Password must contain at least one number.")
      .regex(specialCharRegex, "Password must contain at least one special character."),
    confirm: z.string(),
    agree: z.boolean(),
  })
  .refine((d) => d.password === d.confirm, { message: "Passwords do not match.", path: ["confirm"] })
  .refine((d) => d.agree, { message: "Please accept the Terms of Service to continue.", path: ["agree"] });

export const forgotPasswordSchema = z.object({ identifier });

// Bonus: Matches your identifier-only validation for OTP login
export const otpLoginSchema = z.object({ identifier });
