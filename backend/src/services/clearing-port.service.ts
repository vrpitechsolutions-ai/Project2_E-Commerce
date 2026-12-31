import QRCode from "qrcode";
import PDFDocument from "pdfkit";

import { prisma } from "../config/database.config";

import {
  db,
  payerId,
  paymentTx,
  ref,
  type Db
} from "./payment.service";

import * as repo from "../repositories/clearing-port.repository";

import {
  ClearingError,
  parseQr,
  qrPayload,
  validVpa
} from "../utils/clearing-port-qr.utils";

import type {
  PaymentInput,
  PaymentRow,
  ScanRow
} from "../types/clearing-port.types";

// Check sandbox configuration
export function sandboxEnabled(): boolean {
  if (
    process.env.CLEARING_PORT_SANDBOX !== "true" ||
    process.env.ENVIRONMENT !== "development" ||
    process.env.NODE_ENV === "production" ||
    process.env.APP_ENV === "production"
  ) {
    return false;
  }

  try {
    const url = new URL(
      process.env.DATABASE_URL ?? ""
    );

    return [
      "localhost",
      "127.0.0.1",
      "[::1]"
    ].includes(url.hostname);

  } catch {
    return false;
  }
}

// Resolve authenticated user to financial user
export async function resolvePayer(
  authUserId: unknown
) {
  if (
    typeof authUserId !== "string" ||
    !authUserId
  ) {
    throw new ClearingError(
      401,
      "Authenticated user ID is missing"
    );
  }

  const auth = await prisma.userAccount.findUnique({
    where: {
      userId: authUserId
    }
  });

  if (
    !auth ||
    !auth.isActive ||
    auth.status !== "active"
  ) {
    throw new ClearingError(
      403,
      "Account is not active"
    );
  }

  const userId = await payerId(auth);

  const profile = await repo.profile(userId);

  if (!profile || profile.status !== "active") {
    throw new ClearingError(
      403,
      "Financial profile is not active"
    );
  }

  return userId;
}

// Payment address verification label
function addressLabel(vpa: string | null) {
  return vpa && vpa.endsWith("@invalid")
    ? "SANDBOX_ONLY"
    : "NOT_PROVIDER_VERIFIED";
}

// Format QR scan response
function scanDto(row: ScanRow) {
  let parsed: ReturnType<typeof parseQr> | null = null;

  try {
    parsed = parseQr(row.raw_payload);
  } catch {
    // Older unsupported scans remain visible.
  }

  const matches =
    parsed !== null &&
    row.merchant_vpa === parsed.vpa;

  return {
    id: row.id,
    scanId: row.id,

    qrType: parsed
      ? "UPI"
      : "UNSUPPORTED",

    merchantId: matches
      ? row.merchant_id
      : null,

    merchantName:
      (matches ? row.merchant_name : null) ||
      parsed?.claimedName ||
      null,

    claimedName: parsed?.claimedName ?? null,

    vpa: parsed?.vpa ?? null,

    amountPaise: parsed?.amountPaise ?? null,

    currency: parsed?.currency ?? null,

    verificationStatus:
      matches && row.merchant_verified
        ? "LOCAL_REGISTRY_MATCH"
        : "UNVERIFIED",

    providerVerified: false,

    transactionId: row.result_transaction_id,

    paymentStatus:
      row.payment_status ?? "NOT_INITIATED",

    scannedAt: row.scanned_at
  };
}

// Format payment response
function paymentDto(row: PaymentRow) {
  return {
    id: row.id,
    transactionId: row.id,
    reference: row.txn_ref,
    scanId: row.related_id,
    accountId: row.account_id,
    amountPaise: row.amount_paise,
    currency: "INR",
    recipient: row.counterparty_name,
    vpa: row.counterparty_ref,
    status: row.status,
    rail: row.rail,
    mode: "SANDBOX",
    fundsMoved: false,
    externalTransferInitiated: false,
    createdAt: row.created_at
  };
}

// Get gateway status
export async function gatewayStatus() {
  const rows = await repo.gateways();

  return {
    upiRailStatus: "UNKNOWN",

    livePaymentsConfigured: false,

    gateways: rows.map(gateway => {
      const age = gateway.checked_at
        ? Date.now() - gateway.checked_at.getTime()
        : Infinity;

      return {
        code: gateway.code,
        name: gateway.name,
        mode: gateway.mode,

        status: !gateway.is_enabled
          ? "DISABLED"
          : age < 0 ||
            age > 300000 ||
            gateway.ok === null
          ? "UNKNOWN"
          : gateway.ok
          ? "HEALTHY"
          : "UNHEALTHY",

        latencyMs: gateway.latency_ms,

        lastCheckedAt: gateway.checked_at
      };
    })
  };
}

// Load complete Clearing Port overview
export async function overview(userId: number) {
  const [
    profile,
    accounts,
    recent,
    gateways
  ] = await Promise.all([
    repo.profile(userId),
    repo.wallets(userId),
    repo.listScans(userId, 4, 0),
    gatewayStatus()
  ]);

  if (!profile) {
    throw new ClearingError(
      404,
      "Financial profile not found"
    );
  }

  const availableBalance = accounts.reduce(
    (sum, account) =>
      sum + BigInt(account.available_paise),
    0n
  ).toString();

  return {
    identity: {
      financialUserId: profile.id,

      publicId: profile.public_id,

      fullName: profile.full_name,

      displayName: profile.display_name,

      vpa: profile.vpa,

      membershipTier: profile.membership_tier,

      membershipName: profile.membership_name,

      vpaStatus: addressLabel(profile.vpa)
    },

    currency: "INR",

    availableWalletBalancePaise: availableBalance,

    settlementSources: accounts,

    recentScans: recent.rows.map(scanDto),

    gateway: gateways,

    paymentMode: sandboxEnabled()
      ? "SANDBOX"
      : "DISABLED"
  };
}

// Scan QR and save to database
export async function scan(
  userId: number,
  raw: unknown
) {
  const parsed = parseQr(raw);

  const merchant = await repo.merchant(parsed.vpa);

  const id = await repo.createScan(
    userId,
    qrPayload(parsed),
    merchant?.id ?? null
  );

  return scanDetails(userId, id);
}

// Individual scan details
export async function scanDetails(
  userId: number,
  id: number,
  tx: Db = db
) {
  const row = await repo.getScan(userId, id, tx);

  if (!row) {
    throw new ClearingError(404, "Scan not found");
  }

  return scanDto(row);
}

// Get recent or paginated scans
export async function scans(
  userId: number,
  page: number,
  limit: number,
  offset: number
) {
  const { rows, total } = await repo.listScans(
    userId,
    limit,
    offset
  );

  return {
    items: rows.map(scanDto),
    page,
    limit,
    total
  };
}

// Prepare personal QR payload
async function personalPayload(userId: number) {
  const profile = await repo.profile(userId);

  if (
    !profile?.vpa ||
    !validVpa(profile.vpa)
  ) {
    throw new ClearingError(
      409,
      "No valid VPA is configured for your financial profile"
    );
  }

  if (
    profile.vpa.endsWith("@invalid") &&
    !sandboxEnabled()
  ) {
    throw new ClearingError(
      409,
      "Sandbox VPA is disabled"
    );
  }

  const payload = qrPayload({
    vpa: profile.vpa,
    claimedName: profile.full_name,
    amountPaise: null,
    currency: "INR"
  });

  return {
    profile,
    payload,
    verificationStatus: addressLabel(profile.vpa)
  };
}

// Generate personal Sovereign QR
export async function myQr(userId: number) {
  const {
    profile,
    payload,
    verificationStatus
  } = await personalPayload(userId);

  const qrDataUrl = await QRCode.toDataURL(
    payload,
    {
      width: 512,
      margin: 4,
      errorCorrectionLevel: "M"
    }
  );

  return {
    name: profile.full_name,

    vpa: profile.vpa,

    membershipTier: profile.membership_tier,

    membershipName: profile.membership_name,

    verificationStatus,

    payload,

    qrDataUrl
  };
}

// Download QR code as SVG or PDF
export async function downloadQr(
  userId: number,
  format: "svg" | "pdf"
) {
  const {
    profile,
    payload,
    verificationStatus
  } = await personalPayload(userId);

  if (format === "svg") {
    const svg = await QRCode.toString(
      payload,
      {
        type: "svg",
        margin: 4,
        errorCorrectionLevel: "M"
      }
    );

    return {
      mime: "image/svg+xml",
      extension: "svg",
      bytes: Buffer.from(svg)
    };
  }

  const qr = await QRCode.toBuffer(
    payload,
    {
      width: 1000,
      margin: 4,
      errorCorrectionLevel: "M"
    }
  );

  const doc = new PDFDocument({
    size: "A5",
    margin: 36
  });

  const bytes = await new Promise<Buffer>(
    (resolve, reject) => {
      const chunks: Buffer[] = [];

      doc.on("data", (chunk: Buffer) => {
        chunks.push(chunk);
      });

      doc.on("end", () => {
        resolve(Buffer.concat(chunks));
      });

      doc.on("error", reject);

      try {
        doc
          .fontSize(18)
          .text("My Sovereign QR", {
            align: "center"
          });

        doc
          .moveDown()
          .fontSize(12)
          .text(profile.full_name, {
            align: "center"
          });

        doc.text(profile.vpa ?? "", {
          align: "center"
        });

        doc
          .moveDown()
          .fontSize(10)
          .text(verificationStatus, {
            align: "center"
          });

        doc.image(
          qr,
          (doc.page.width - 250) / 2,
          doc.y + 15,
          {
            fit: [250, 250]
          }
        );

        doc.end();

      } catch (error) {
        doc.destroy();
        reject(error);
      }
    }
  );

  return {
    mime: "application/pdf",
    extension: "pdf",
    bytes
  };
}

// Validate payment eligibility
async function evaluate(
  userId: number,
  input: PaymentInput,
  tx: Db = db
) {
  const [
    profile,
    row,
    accounts,
    usage
  ] = await Promise.all([
    repo.profile(userId, tx),

    repo.getScan(
      userId,
      input.scanId,
      tx
    ),

    repo.wallets(userId, tx),

    repo.limitsUsed(userId, tx)
  ]);

  if (!profile) {
    throw new ClearingError(
      404,
      "Financial profile not found"
    );
  }

  if (!row) {
    throw new ClearingError(404, "Scan not found");
  }

  const parsed = parseQr(row.raw_payload);

  if (
    parsed.amountPaise !== null &&
    parsed.amountPaise !== input.amountPaise
  ) {
    throw new ClearingError(
      422,
      "Amount must match the fixed amount in the QR"
    );
  }

  const receiver = await repo.merchant(
    parsed.vpa,
    tx
  );

  const source = accounts.find(
    account => account.id === input.accountId
  );

  if (!source) {
    throw new ClearingError(
      404,
      "Active wallet not found"
    );
  }

  const amount = BigInt(input.amountPaise);

  const issues: string[] = [];

  if (!sandboxEnabled()) {
    issues.push(
      "Live payment provider is not configured; sandbox initiation is disabled"
    );
  }

  if (
    !source.vault_ref?.startsWith("CP-SANDBOX-")
  ) {
    issues.push(
      "Select a dedicated Clearing Port sandbox wallet"
    );
  }

  if (
    !parsed.vpa.endsWith("@invalid") ||
    !receiver ||
    receiver.is_verified !== true ||
    receiver.id !== row.merchant_id
  ) {
    issues.push(
      "An approved local sandbox merchant is required"
    );
  }

  if (
    profile.status !== "active" ||
    profile.kyc_status !== "verified"
  ) {
    issues.push(
      "Verified financial test profile required"
    );
  }

  if (row.result_transaction_id !== null) {
    issues.push(
      "This scan already has a payment request"
    );
  }

  if (
    BigInt(source.available_paise) < amount
  ) {
    issues.push(
      "Insufficient available wallet balance"
    );
  }

  if (
    BigInt(usage.daily) + amount >
    BigInt(profile.daily_limit_paise)
  ) {
    issues.push(
      "Daily KYC limit exceeded"
    );
  }

  if (
    BigInt(usage.monthly) + amount >
    BigInt(profile.monthly_limit_paise)
  ) {
    issues.push(
      "Monthly KYC limit exceeded"
    );
  }

  return {
    row,
    parsed,
    receiver,
    source,
    issues
  };
}

// Preview payment
export async function preview(
  userId: number,
  input: PaymentInput
) {
  const payment = await evaluate(
    userId,
    input
  );

  return {
    scanId: input.scanId,

    accountId: input.accountId,

    recipient:
      payment.receiver?.name ??
      payment.parsed.claimedName,

    vpa: payment.parsed.vpa,

    verificationStatus:
      payment.receiver?.is_verified
        ? "LOCAL_REGISTRY_MATCH"
        : "UNVERIFIED",

    providerVerified: false,

    currency: "INR",

    amountPaise: input.amountPaise,

    feePaise: "0",

    totalPaise: input.amountPaise,

    availableBalancePaise:
      payment.source.available_paise,

    hypotheticalBalanceAfterPaise: (
      BigInt(payment.source.available_paise) -
      BigInt(input.amountPaise)
    ).toString(),

    mode: sandboxEnabled()
      ? "SANDBOX"
      : "DISABLED",

    canInitiate: payment.issues.length === 0,

    issues: payment.issues
  };
}

// Initiate sandbox payment
export async function initiate(
  userId: number,
  input: PaymentInput,
  key: string
) {
  if (!sandboxEnabled()) {
    throw new ClearingError(
      503,
      "Live payments are not configured. Sandbox is disabled."
    );
  }

  return paymentTx(
    userId,
    async tx => {
      const prior = await repo.paymentByKey(
        userId,
        key,
        tx
      );

      // Idempotency check
      if (prior) {
        if (
          prior.related_type !== repo.SANDBOX_TYPE ||
          prior.related_id !== input.scanId ||
          prior.account_id !== input.accountId ||
          prior.amount_paise !== input.amountPaise
        ) {
          throw new ClearingError(
            409,
            "Idempotency-Key was used for a different request"
          );
        }

        return {
          payment: paymentDto(prior),
          replayed: true
        };
      }

      const locked = await repo.lockScan(
        userId,
        input.scanId,
        tx
      );

      if (!locked) {
        throw new ClearingError(
          404,
          "Scan not found"
        );
      }

      const payment = await evaluate(
        userId,
        input,
        tx
      );

      if (payment.issues.length > 0) {
        throw new ClearingError(
          409,
          payment.issues.join("; ")
        );
      }

      if (!payment.receiver) {
        throw new ClearingError(
          409,
          "Sandbox merchant missing"
        );
      }

      const transaction = await repo.createSandboxPayment(
        tx,
        {
          userId,
          accountId: input.accountId,
          scanId: input.scanId,
          amountPaise: input.amountPaise,
          key,
          ref: ref("CP-SBX"),
          vpa: payment.parsed.vpa,
          name: payment.receiver.name
        }
      );

      return {
        payment: paymentDto(transaction),
        replayed: false
      };
    }
  );
}

// Retrieve payment status
export async function paymentStatus(
  userId: number,
  id: number
) {
  const row = await repo.getPayment(userId, id);

  if (!row) {
    throw new ClearingError(
      404,
      "Clearing Port payment not found"
    );
  }

  return paymentDto(row);
}

// Retrieve payment history
export async function paymentHistory(
  userId: number,
  page: number,
  limit: number,
  offset: number
) {
  const { rows, total } = await repo.history(
    userId,
    limit,
    offset
  );

  return {
    items: rows.map(paymentDto),
    page,
    limit,
    total
  };
}

// Search merchant records
export async function search(q: unknown) {
  if (
    typeof q !== "string" ||
    q.trim().length < 2 ||
    q.length > 100
  ) {
    throw new ClearingError(
      400,
      "Search requires 2-100 characters"
    );
  }

  const rows = await repo.searchMerchants(
    q.trim()
  );

  return {
    items: rows.map(merchant => ({
      id: merchant.id,

      name: merchant.name,

      vpa: merchant.vpa,

      verificationStatus:
        merchant.is_verified
          ? "LOCAL_REGISTRY_MATCH"
          : "UNVERIFIED",

      providerVerified: false
    })),

    scope: "LOCAL_MERCHANT_REGISTRY"
  };
}