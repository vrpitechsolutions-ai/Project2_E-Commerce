import { Router } from "express";

import {
  requireAuth
} from "../middlewares/auth.middleware";

import {
  paymentLimit
} from "../middlewares/paymentLimit.middleware";

import * as controller from "../controllers/clearing-port.controller";

const router = Router();

// Authentication required for all endpoints
router.use(requireAuth);

// Dashboard
router.get(
  "/overview",
  controller.overview
);

// QR Scanner
router.post(
  "/scan",
  paymentLimit,
  controller.scanQr
);

router.get(
  "/scans/recent",
  controller.recentScans
);

router.get(
  "/scans",
  controller.scanHistory
);

router.get(
  "/scans/:id",
  controller.getScan
);

// Personal QR
router.get(
  "/my-qr",
  controller.myQr
);

router.get(
  "/my-qr/download",
  controller.downloadQr
);

// Settlement Accounts
router.get(
  "/settlement-sources",
  controller.settlementSources
);

// Gateway Status
router.get(
  "/gateway/status",
  controller.gatewayStatus
);

// Merchant Search
router.get(
  "/search",
  controller.search
);

// Payment Preview
router.post(
  "/payments/preview",
  paymentLimit,
  controller.paymentPreview
);

// Payment Initiation
router.post(
  "/payments/initiate",
  paymentLimit,
  controller.paymentInitiate
);

// Payment History
router.get(
  "/payments/history",
  controller.paymentHistory
);

// Payment Status
router.get(
  "/payments/:id/status",
  controller.paymentStatus
);

export default router;