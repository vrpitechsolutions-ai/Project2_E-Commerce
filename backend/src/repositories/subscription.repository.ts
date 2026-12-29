import { Db, db } from '../services/payment.service';

// Plans are products in the 'cloud' category; each billing period is its own product
export const subscriptionRepository = {
  plans: (id: number | null = null, tx: Db = db) => tx.$queryRaw<any[]>`
    SELECT p.id, p.sku, p.name, p.description, p.price_paise::text AS price_paise,
           p.billing_period, p.badge, p.features_json AS features
    FROM products p JOIN product_categories c ON c.id = p.category_id
    WHERE c.code = 'cloud' AND p.is_active AND p.billing_period IN ('monthly','yearly')
      AND (${id}::int IS NULL OR p.id = ${id}::int)
    ORDER BY p.price_paise`,

  mine: (userId: number, orderId: number | null = null, tx: Db = db) => tx.$queryRaw<any[]>`
    SELECT s.id, s.product_id AS plan_id, p.name, s.billing_period, s.seats, s.status,
           s.starts_on::text AS starts_on, s.ends_on::text AS ends_on, o.order_ref,
           o.total_paise::text AS total_paise, o.gst_paise::text AS gst_paise
    FROM subscriptions s JOIN products p ON p.id = s.product_id
    LEFT JOIN orders o ON o.id = s.order_id
    WHERE s.user_id = ${userId}::int AND (${orderId}::int IS NULL OR o.id = ${orderId}::int)
    ORDER BY s.id DESC LIMIT 100`,
};
