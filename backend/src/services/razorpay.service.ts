
import crypto from "crypto";
import Razorpay from "razorpay";
import { settings } from "../config/env.config";

export class RazorpayService {
  private getClient(): Razorpay {
    const keyId = settings.RAZORPAY_KEY_ID;
    const keySecret = settings.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      throw new Error(
        "Razorpay is not configured. Add the approved Test Mode credentials to the backend .env file."
      );
    }

    return new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  getKeyId(): string {
    const keyId = settings.RAZORPAY_KEY_ID;

    if (!keyId || !settings.RAZORPAY_KEY_SECRET) {
      throw new Error("Razorpay credentials are not configured");
    }

    return keyId;
  }

  async createOrder(amountPaise: number, receipt: string) {
    if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
      throw new Error("Invalid payment amount");
    }

    return this.getClient().orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
    });
  }

  verifyPaymentSignature(
    orderId: string,
    paymentId: string,
    signature: string
  ): boolean {
    const secret = settings.RAZORPAY_KEY_SECRET;

    if (!secret || !/^[a-f0-9]{64}$/i.test(signature)) {
      return false;
    }

    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest();

    const received = Buffer.from(signature, "hex");

    return (
      expected.length === received.length &&
      crypto.timingSafeEqual(expected, received)
    );
  }

  async fetchPayment(paymentId: string) {
    return this.getClient().payments.fetch(paymentId);
  }
}

export const razorpayService = new RazorpayService();
