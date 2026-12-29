import { randomBytes } from "node:crypto";

export function generateReferralCode(): string {
  return `AURAVIP${randomBytes(5)
    .toString("hex")
    .toUpperCase()}`;
}

export function normalizeReferralCode(
  code: string
): string {
  return code.trim().toUpperCase();
}