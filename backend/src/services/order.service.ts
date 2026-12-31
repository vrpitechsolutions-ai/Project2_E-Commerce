import { randomUUID } from "crypto";
import { OrderRepository } from "../repositories/order.repository";
import type { OttCheckoutInput } from "../validators/order.validator";

export class OrderService {
  constructor(private readonly orderRepository: OrderRepository) {}

  async buyProducts(
    userId: number,
    items: Array<{ productId: number; quantity: number }>
  ) {
    if (!items || items.length === 0) {
      throw new Error("At least one product is required");
    }

    if (
      items.some(
        (item) =>
          !Number.isInteger(item.productId) ||
          item.productId <= 0 ||
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0
      )
    ) {
      throw new Error("Invalid product ID or quantity");
    }

    const productIds = items.map((item) => item.productId);

    if (new Set(productIds).size !== productIds.length) {
      throw new Error("Duplicate product IDs are not allowed");
    }

    return this.orderRepository.createOrder({
      userId,
      orderRef: `ORD-${randomUUID()}`,
      items,
    });
  }

  async checkoutOttSubscription(
    userIntId: number,
    userUuid: string,
    input: OttCheckoutInput
  ) {
    const shortId = randomUUID().slice(0, 6).toUpperCase();
    return this.orderRepository.createOttCheckoutOrder({
      userIntId,
      userUuid,
      orderRef: `#SUB-${shortId}-OTT`,
      contractRef: `CNT-${shortId}`,
      productId: input.productId,
      billingCycle: input.billingCycle,
      addonIds: input.addonIds,
      couponCode: input.couponCode,
      clearCart: input.clearCart,
    });
  }

  async getMyOrders(userId: number) {
    return this.orderRepository.getOrdersByUser(userId);
  }

  async getMyOrder(orderId: number, userId: number) {
    if (!Number.isInteger(orderId) || orderId <= 0) {
      throw new Error("Invalid order ID");
    }

    const order = await this.orderRepository.getOrderById(orderId, userId);

    if (!order) {
      throw new Error("Order not found");
    }

    return order;
  }
}
