
import crypto from "crypto";
import { Prisma } from "@prisma/client";
import type { Request, Response } from "express";

import { prisma } from "../config/database.config";
import { settings } from "../config/env.config";
import { InvoicingRepository } from "../repositories/invoicing.repository";

type RazorpayWebhookPayload = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        status?: string;
        captured?: boolean;
      };
    };
  };
};

const invoicingRepository = new InvoicingRepository(prisma);

export const razorpayWebhookController = async (
  req: Request,
  res: Response
) => {
  try {
    const webhookSecret = settings.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      return res.status(503).json({
        success: false,
        message: "Razorpay webhook is not configured",
      });
    }

    const signature = req.headers["x-razorpay-signature"];
    const eventId = req.headers["x-razorpay-event-id"];

    if (
      typeof signature !== "string" ||
      !/^[a-f0-9]{128}$/i.test(signature) ||
      typeof eventId !== "string" ||
      !eventId.trim() ||
      eventId !== eventId.trim() ||
      eventId.length > 255 ||
      !Buffer.isBuffer(req.body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook request",
      });
    }

    // Verify the signature against the original raw request body.
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.body)
      .digest();

    const receivedSignature = Buffer.from(signature, "hex");

    if (
      expectedSignature.length !== receivedSignature.length ||
      !crypto.timingSafeEqual(expectedSignature, receivedSignature)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    let payload: RazorpayWebhookPayload;

    try {
      payload = JSON.parse(
        req.body.toString("utf8")
      ) as RazorpayWebhookPayload;
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook payload",
      });
    }

    const event = payload.event;
    const payment = payload.payload?.payment?.entity;

    // Record the event before processing so failed deliveries can retry.
    let webhookEvent;

    try {
      webhookEvent = await prisma.razorpayWebhookEvent.create({
        data: {
          eventId,
          eventType: event ?? "unknown",
          providerOrderId: payment?.order_id ?? null,
          providerPaymentId: payment?.id ?? null,
          status: "received",
        },
      });
    } catch (error) {
      // Only treat Prisma unique-constraint errors as duplicates.
      if (
        !(
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002"
        )
      ) {
        throw error;
      }

      webhookEvent = await prisma.razorpayWebhookEvent.findUnique({
        where: { eventId },
      });

      if (!webhookEvent) {
        throw new Error("Unable to retrieve duplicate webhook event");
      }

      if (webhookEvent.status === "processed") {
        return res.status(200).json({
          success: true,
          message: "Duplicate webhook event already processed",
        });
      }
    }

    // Ignore unsupported events after recording them.
    if (
      event !== "payment.captured" &&
      event !== "payment.failed"
    ) {
      await prisma.razorpayWebhookEvent.update({
        where: { eventId },
        data: {
          status: "processed",
          processedAt: new Date(),
        },
      });

      return res.status(200).json({
        success: true,
        message: "Webhook event ignored",
      });
    }

    if (
      !payment?.id ||
      !payment.order_id ||
      !Number.isSafeInteger(payment.amount) ||
      payment.amount === undefined ||
      payment.amount <= 0 ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment details in webhook",
      });
    }

    if (
      event === "payment.captured" &&
      (payment.status !== "captured" || payment.captured !== true)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not captured",
      });
    }

    if (
      event === "payment.failed" &&
      payment.status !== "failed"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment failure status is invalid",
      });
    }

    const attempt = await prisma.paymentAttempt.findUnique({
      where: {
        providerOrderId: payment.order_id,
      },
    });

    if (!attempt || attempt.provider !== "razorpay") {
      await prisma.razorpayWebhookEvent.update({
        where: { eventId },
        data: {
          status: "processed",
          processedAt: new Date(),
        },
      });

      return res.status(200).json({
        success: true,
        message: "Payment order not found; event ignored",
      });
    }

    if (attempt.amountPaise !== BigInt(payment.amount)) {
      return res.status(400).json({
        success: false,
        message: "Webhook payment amount does not match the order",
      });
    }

    // Shared finalization prevents duplicate ledger entries.
    await invoicingRepository.finalizePayment(
      attempt.id,
      payment.id,
      event === "payment.captured" ? "captured" : "failed",
      false
    );

    // Mark processed only after payment finalization succeeds.
    await prisma.razorpayWebhookEvent.update({
      where: { eventId },
      data: {
        status: "processed",
        processedAt: new Date(),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
    });
  } catch (error) {
    console.error("Razorpay webhook error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process Razorpay webhook",
    });
  }
};
