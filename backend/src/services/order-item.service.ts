import { OrderItemRepository } from "../repositories/order-item.repository";

export class OrderItemService {
  constructor(
    private readonly orderItemRepository: OrderItemRepository
  ) {}

  async getItemsByOrderId(orderId: number, userId: number) {
    if (!Number.isInteger(orderId) || orderId <= 0) {
      throw new Error("Invalid order ID");
    }

    const items = await this.orderItemRepository.getItemsByOrderId(orderId, userId);
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("Order not found");
    }
    return items;
  }

  async getItemById(itemId: number, userId: number) {
    if (!Number.isInteger(itemId) || itemId <= 0) {
      throw new Error("Invalid order item ID");
    }

    const items = await this.orderItemRepository.getItemById(
      itemId,
      userId
    );

    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("Order item not found");
    }

    return items[0];
  }

  async getUserOrderItems(userId: number) {
    return this.orderItemRepository.getUserOrderItems(userId);
  }
}