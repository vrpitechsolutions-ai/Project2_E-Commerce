import {
  ClearingError,
  paise
} from "../utils/clearing-port-qr.utils";

import type {
  PaymentInput
} from "../types/clearing-port.types";

export function positiveId(
  value: unknown,
  field: string
): number {
  if (
    (
      typeof value !== "string" &&
      typeof value !== "number"
    ) ||
    !/^[1-9]\d{0,9}$/.test(String(value))
  ) {
    throw new ClearingError(400, `Invalid ${field}`);
  }

  const number = Number(value);

  if (
    !Number.isSafeInteger(number) ||
    number > 2147483647
  ) {
    throw new ClearingError(400, `Invalid ${field}`);
  }

  return number;
}

export function paymentInput(body: unknown): PaymentInput {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new ClearingError(
      400,
      "Payment body is required"
    );
  }

  const input = body as Record<string, unknown>;

  return {
    scanId: positiveId(input.scanId, "scanId"),

    accountId: positiveId(
      input.accountId,
      "accountId"
    ),

    amountPaise: paise(input.amountPaise)
  };
}

export function idempotencyKey(value: unknown): string {
  if (
    typeof value !== "string" ||
    !/^[A-Za-z0-9._-]{8,100}$/.test(value)
  ) {
    throw new ClearingError(
      400,
      "A valid Idempotency-Key header is required"
    );
  }

  return value;
}

export function pageInput(
  page: unknown,
  limit: unknown
) {
  const currentPage =
    page === undefined
      ? 1
      : positiveId(page, "page");

  const pageLimit =
    limit === undefined
      ? 20
      : positiveId(limit, "limit");

  if (currentPage > 10000 || pageLimit > 100) {
    throw new ClearingError(
      400,
      "Page or limit is too large"
    );
  }

  return {
    page: currentPage,
    limit: pageLimit,
    offset: (currentPage - 1) * pageLimit
  };
}