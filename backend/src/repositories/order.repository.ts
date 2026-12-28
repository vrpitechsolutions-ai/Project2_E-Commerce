import { PrismaClient } from "@prisma/client";

export class OrderRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createOrder(data: {
    userId: number;
    orderRef: string;
    items: Array<{ productId: number; quantity: number }>;
  }) {
    return this.prisma.$transaction(async (tx) => {
      let subtotal = 0n;
      const validatedItems: Array<{
        productId: number;
        quantity: number;
        unitPrice: bigint;
      }> = [];

      // Read current prices from the database. Never trust prices from the client.
      for (const item of data.items) {
        const products = await tx.$queryRaw<
          Array<{ id: number; price_paise: bigint; is_active: boolean }>
        >`
          SELECT id, price_paise, is_active
          FROM products
          WHERE id = ${item.productId}
          FOR SHARE
        `;

        const product = products[0];

        if (!product || !product.is_active) {
          throw new Error(`Product ${item.productId} is unavailable`);
        }

        const unitPrice = BigInt(product.price_paise);
        subtotal += unitPrice * BigInt(item.quantity);

        validatedItems.push({
          productId: product.id,
          quantity: item.quantity,
          unitPrice,
        });
      }

      // Other charges remain zero until your company's pricing rules are supplied.
      const orders = await tx.$queryRaw<
        Array<{ id: number; order_ref: string; total_paise: bigint; status: string }>
      >`
        INSERT INTO orders (
          order_ref,
          user_id,
          subtotal_paise,
          addons_paise,
          discount_paise,
          gst_paise,
          cashback_paise,
          total_paise,
          status
        )
        VALUES (
          ${data.orderRef},
          ${data.userId},
          ${subtotal},
          0,
          0,
          0,
          0,
          ${subtotal},
          'pending'
        )
        RETURNING id, order_ref, total_paise, status
      `;

      const order = orders[0];

      for (const item of validatedItems) {
        await tx.$executeRaw`
          INSERT INTO order_items (
            order_id,
            product_id,
            quantity,
            unit_paise
          )
          VALUES (
            ${order.id},
            ${item.productId},
            ${item.quantity},
            ${item.unitPrice}
          )
        `;
      }

      return {
        ...order,
        items: validatedItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPricePaise: item.unitPrice.toString(),
        })),
      };
    });
  }

  async getOrdersByUser(userId: number) {
    return this.prisma.$queryRaw`
      SELECT *
      FROM orders
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `;
  }

  async getOrderById(orderId: number, userId: number) {
    const orders = await this.prisma.$queryRaw<
      Array<Record<string, unknown>>
    >`
      SELECT *
      FROM orders
      WHERE id = ${orderId}
        AND user_id = ${userId}
    `;

    if (!orders.length) return null;

    const items = await this.prisma.$queryRaw`
      SELECT
        oi.id,
        oi.order_id,
        oi.product_id,
        oi.quantity,
        oi.unit_paise,
        p.name AS product_name,
        p.sku
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = ${orderId}
    `;

    return { ...orders[0], items };
  }
}