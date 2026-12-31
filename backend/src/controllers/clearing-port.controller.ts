import type {
  Request,
  RequestHandler,
  Response
} from "express";

import * as service from "../services/clearing-port.service";

import * as repo from "../repositories/clearing-port.repository";

import { PaymentError } from "../services/payment.service";

import {
  ClearingError
} from "../utils/clearing-port-qr.utils";

import {
  idempotencyKey,
  pageInput,
  paymentInput,
  positiveId
} from "../validators/clearing-port.validator";

type Work = (
  req: Request,
  res: Response,
  userId: number
) => Promise<void>;

// Common authenticated controller wrapper
function authed(work: Work): RequestHandler {
  return async (req, res, next) => {
    try {
     if (!req.currentUser) {
  throw new ClearingError(401, "Unauthorized");
}

const userId = await service.resolvePayer(
  req.currentUser.userId
);

      res.setHeader(
        "Cache-Control",
        "no-store"
      );

      await work(req, res, userId);

    } catch (error) {
      if (
        error instanceof ClearingError ||
        error instanceof PaymentError
      ) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message
        });

        return;
      }

      next(error);
    }
  };
}

// Common success response
function ok(
  res: Response,
  data: unknown,
  status = 200
) {
  res.status(status).json({
    success: true,
    data
  });
}

// Load dashboard
export const overview = authed(
  async (_req, res, userId) => {
    const data = await service.overview(userId);

    ok(res, data);
  }
);

// Scan QR
export const scanQr = authed(
  async (req, res, userId) => {
    const data = await service.scan(
      userId,
      req.body?.qrPayload
    );

    ok(res, data, 201);
  }
);

// Recent scanned merchants
export const recentScans = authed(
  async (_req, res, userId) => {
    const data = await service.scans(
      userId,
      1,
      4,
      0
    );

    ok(res, data);
  }
);

// Complete scan history
export const scanHistory = authed(
  async (req, res, userId) => {
    const pagination = pageInput(
      req.query.page,
      req.query.limit
    );

    const data = await service.scans(
      userId,
      pagination.page,
      pagination.limit,
      pagination.offset
    );

    ok(res, data);
  }
);

// Individual scan
export const getScan = authed(
  async (req, res, userId) => {
    const scanId = positiveId(
      req.params.id,
      "scanId"
    );

    const data = await service.scanDetails(
      userId,
      scanId
    );

    ok(res, data);
  }
);

// Personal QR
export const myQr = authed(
  async (_req, res, userId) => {
    const data = await service.myQr(userId);

    ok(res, data);
  }
);

// Download personal QR
export const downloadQr = authed(
  async (req, res, userId) => {
    const format = req.query.format;

    if (
      format !== "svg" &&
      format !== "pdf"
    ) {
      throw new ClearingError(
        400,
        "format must be svg or pdf"
      );
    }

    const file = await service.downloadQr(
      userId,
      format
    );

    res.setHeader(
      "Content-Type",
      file.mime
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="my-sovereign-qr.${file.extension}"`
    );

    res.send(file.bytes);
  }
);

// Settlement accounts
export const settlementSources = authed(
  async (_req, res, userId) => {
    const data = await repo.wallets(userId);

    ok(res, data);
  }
);

// Payment gateway status
export const gatewayStatus = authed(
  async (_req, res) => {
    const data = await service.gatewayStatus();

    ok(res, data);
  }
);

// Search merchants
export const search = authed(
  async (req, res) => {
    const data = await service.search(
      req.query.q
    );

    ok(res, data);
  }
);

// Payment preview
export const paymentPreview = authed(
  async (req, res, userId) => {
    const input = paymentInput(req.body);

    const data = await service.preview(
      userId,
      input
    );

    ok(res, data);
  }
);

// Initiate payment
export const paymentInitiate = authed(
  async (req, res, userId) => {
    if (req.body?.confirm !== true) {
      throw new ClearingError(
        400,
        "Explicit payment confirmation is required"
      );
    }

    const input = paymentInput(req.body);

    const key = idempotencyKey(
      req.get("Idempotency-Key")
    );

    const result = await service.initiate(
      userId,
      input,
      key
    );

    ok(
      res,
      result,
      result.replayed ? 200 : 202
    );
  }
);

// Retrieve payment status
export const paymentStatus = authed(
  async (req, res, userId) => {
    const paymentId = positiveId(
      req.params.id,
      "paymentId"
    );

    const data = await service.paymentStatus(
      userId,
      paymentId
    );

    ok(res, data);
  }
);

// Get payment history
export const paymentHistory = authed(
  async (req, res, userId) => {
    const pagination = pageInput(
      req.query.page,
      req.query.limit
    );

    const data = await service.paymentHistory(
      userId,
      pagination.page,
      pagination.limit,
      pagination.offset
    );

    ok(res, data);
  }
);