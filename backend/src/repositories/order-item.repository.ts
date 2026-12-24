import { PrismaClient } from "@prisma/client";

export class OrderItemRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getItemsByOrderId(orderId: number, userId: number) {
    return this.prisma.$queryRaw`
      SELECT
        oi.id,
        oi.order_id,
        oi.product_id,
        oi.quantity,
        oi.unit_paise AS unit_price_paise,
        oi.seats,
        oi.addons_json,
        oi.contract_ref,
        p.name AS product_name,
        p.sku
      FROM order_items oi
      INNER JOIN products p ON p.id = oi.product_id
      INNER JOIN orders o ON o.id = oi.order_id
      WHERE oi.order_id = ${orderId}
        AND o.user_id = ${userId}
      ORDER BY oi.id ASC
    `;
  }

  async getItemById(itemId: number, userId: number) {
    const items = await this.prisma.$queryRaw`
      SELECT
        oi.id,
        oi.order_id,
        oi.product_id,
        oi.quantity,
        oi.unit_paise AS unit_price_paise,
        oi.seats,
        oi.addons_json,
        oi.contract_ref,
        p.name AS product_name,
        p.sku
      FROM order_items oi
      INNER JOIN products p ON p.id = oi.product_id
      INNER JOIN orders o ON o.id = oi.order_id
      WHERE oi.id = ${itemId}
        AND o.user_id = ${userId}
    `;

    return items;
  }

  async getUserOrderItems(userId: number) {
    return this.prisma.$queryRaw`
      SELECT
        oi.id,
        oi.order_id,
        oi.product_id,
        oi.quantity,
        oi.unit_paise AS unit_price_paise,
        p.name AS product_name,
        p.sku
      FROM order_items oi
      INNER JOIN orders o ON o.id = oi.order_id
      INNER JOIN products p ON p.id = oi.product_id
      WHERE o.user_id = ${userId}
      ORDER BY o.created_at DESC
    `;
  }
}