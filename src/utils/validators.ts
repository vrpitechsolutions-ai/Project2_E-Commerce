import type { ZodError } from "zod";
import type { Identifier, IdentifierValue } from "../types/common.types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const INVALID_EMAIL = "Enter a valid email address.";
export const INVALID_MOBILE = "Enter a valid mobile number.";
export const INVALID_INDIA_MOBILE = "Enter a valid 10-digit mobile number.";

export const emptyIdentifier = (): IdentifierValue => ({
  method: "mobile",
  countryCode: "+91",
  value: "",
});

export function identifierMessage(v: IdentifierValue): string {
  if (v.method === "email") return INVALID_EMAIL;
  return v.countryCode === "+91" ? INVALID_INDIA_MOBILE : INVALID_MOBILE;
}

export function toIdentifier(v: IdentifierValue): Identifier | null {
  const value = v.value.trim();
  if (v.method === "email") {
    return EMAIL.test(value) ? { type: "email", email: value.toLowerCase() } : null;
  }
  const phone = value.replace(/[\s-]/g, "");
  const ok = v.countryCode === "+91" ? /^\d{10}$/.test(phone) : /^\d{6,14}$/.test(phone);
  return ok ? { type: "phone", countryCode: v.countryCode, phone } : null;
}

/** First error message for each top-level field, e.g. { confirm: "Passwords do not match." } */
export function getFieldErrors(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
