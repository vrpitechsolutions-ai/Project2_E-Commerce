import type { ParsedQr } from "../types/clearing-port.types";

export class ClearingError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    this.name = "ClearingError";
  }
}

const VPA = /^[a-z0-9._-]{1,100}@[a-z0-9][a-z0-9.-]{1,63}$/i;

const MAX = 9223372036854775807n;

export function validVpa(value: string): boolean {
  return VPA.test(value);
}

export function paise(value: unknown): string {
  if (
    typeof value === "number" &&
    !Number.isSafeInteger(value)
  ) {
    throw new ClearingError(
      400,
      "amountPaise must be an exact integer"
    );
  }

  if (
    typeof value !== "number" &&
    typeof value !== "string"
  ) {
    throw new ClearingError(
      400,
      "amountPaise is required"
    );
  }

  const amount = String(value);

  if (!/^[0-9]{1,19}$/.test(amount)) {
    throw new ClearingError(400, "Invalid amountPaise");
  }

  const number = BigInt(amount);

  if (number <= 0n || number > MAX) {
    throw new ClearingError(
      400,
      "Amount is outside the valid range"
    );
  }

  return number.toString();
}

export function parseQr(raw: unknown): ParsedQr {
  if (
    typeof raw !== "string" ||
    raw.length > 2048 ||
    /[\u0000-\u001f\u007f]/.test(raw)
  ) {
    throw new ClearingError(400, "Invalid QR payload");
  }

  let url: URL;

  try {
    decodeURIComponent(raw);
    url = new URL(raw);
  } catch {
    throw new ClearingError(422, "Invalid QR URL");
  }

  if (
    !/^upi:\/\/pay\?/i.test(raw) ||
    url.protocol !== "upi:" ||
    url.hostname.toLowerCase() !== "pay" ||
    url.pathname ||
    url.port ||
    url.username ||
    url.password ||
    url.hash
  ) {
    throw new ClearingError(
      422,
      "Only UPI payment QR payloads are supported"
    );
  }

  const seen = new Set<string>();

  for (const [key] of url.searchParams) {
    if (seen.has(key.toLowerCase())) {
      throw new ClearingError(
        422,
        "Duplicate QR parameter"
      );
    }

    seen.add(key.toLowerCase());
  }

  const address = url.searchParams.get("pa") ?? "";

  if (!validVpa(address)) {
    throw new ClearingError(422, "Invalid payment address");
  }

  const currency = url.searchParams.get("cu");

  if (currency !== null && currency !== "INR") {
    throw new ClearingError(422, "Only INR is supported");
  }

  const name = url.searchParams.get("pn");

  if (
    name !== null &&
    (
      name.length > 140 ||
      /[\u0000-\u001f\u007f]/.test(name)
    )
  ) {
    throw new ClearingError(
      422,
      "Invalid QR recipient name"
    );
  }

  const amount = url.searchParams.get("am");

  let amountPaise: string | null = null;

  if (amount !== null) {
    if (!/^\d{1,17}(\.\d{1,2})?$/.test(amount)) {
      throw new ClearingError(422, "Invalid QR amount");
    }

    const [whole, fraction = ""] = amount.split(".");

    amountPaise = paise(
      (
        BigInt(whole) * 100n +
        BigInt(fraction.padEnd(2, "0"))
      ).toString()
    );
  }

  return {
    vpa: address.toLowerCase(),
    claimedName: name?.trim() || null,
    amountPaise,
    currency: "INR"
  };
}

export function qrPayload(qr: ParsedQr): string {
  const query = new URLSearchParams({
    pa: qr.vpa,
    cu: "INR"
  });

  if (qr.claimedName) {
    query.set("pn", qr.claimedName);
  }

  if (qr.amountPaise !== null) {
    const value = BigInt(paise(qr.amountPaise));

    query.set(
      "am",
      `${value / 100n}.${(value % 100n)
        .toString()
        .padStart(2, "0")}`
    );
  }

  return `upi://pay?${query.toString()}`;
}