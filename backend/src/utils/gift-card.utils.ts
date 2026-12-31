import { randomBytes } from "crypto";
import { AppError } from "../middlewares/error.middleware";
 
export function generateVoucherCode(): string {
  return `SGV-${randomBytes(6).toString("hex").toUpperCase()}`;
}
 
export function rupeesToPaise(amount: number): bigint {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new AppError("Invalid amount", 400);
  }
 
  return BigInt(Math.round(amount * 100));
}
 
export function paiseToRupees(amount: bigint): number {
  return Number(amount) / 100;
}

export function serializeBigInt<T>(value: T): T {
  if (typeof value === "bigint") {
    return value.toString() as unknown as T;
  }
  if (value instanceof Date || value === null || typeof value !== "object") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => serializeBigInt(item)) as unknown as T;
  }
  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    result[key] = serializeBigInt(val);
  }
  return result as T;
}
 