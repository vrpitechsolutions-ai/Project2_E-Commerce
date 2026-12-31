import { subscriptionRepository as repo } from '../repositories/subscription.repository';
import { SubscribeInput } from '../validators/subscription.validator';
import { PaymentError, addMiles, charge, findPayment, paymentTx, ref } from './payment.service';

const GST_PERCENT = BigInt(18); // the screen shows prices excluding GST

export const subscriptionService = {
  plans: () => repo.plans(),
  mine: (userId: number) => repo.mine(userId),

  subscribe: (userId: number, key: string, input: SubscribeInput) => paymentTx(userId, async (tx) => {
    const earlier = await findPayment(tx, userId, key, 'order');
    if (earlier) {
      const [s] = await repo.mine(userId, earlier.related_id, tx);
      if (s.plan_id !== input.plan_id || s.seats !== input.seats)
        throw new PaymentError(422, 'Idempotency-Key was already used for another order');
      return { replayed: true, subscription: s };
    }
    const [plan] = await repo.plans(input.plan_id, tx);
    if (!plan) throw new PaymentError(404, 'Plan not found');
    const [active] = await tx.$queryRaw<unknown[]>`
      SELECT 1 AS ok FROM subscriptions WHERE user_id = ${userId}::int AND status = 'active'
      AND product_id = ${input.plan_id}::int AND (ends_on IS NULL OR ends_on > CURRENT_DATE)`;
    if (active) throw new PaymentError(409, 'You already have this plan');

    // price_paise is the amount per user for one billing period
    const subtotal = BigInt(plan.price_paise) * BigInt(input.seats);
    const gst = (subtotal * GST_PERCENT + BigInt(50)) / BigInt(100);
    const total = subtotal + gst;
    const [order] = await tx.$queryRaw<{ id: number }[]>`
      INSERT INTO orders (order_ref, user_id, subtotal_paise, gst_paise, total_paise, status)
      VALUES (${ref('SUB')}, ${userId}::int, ${subtotal.toString()}::bigint, ${gst.toString()}::bigint,
        ${total.toString()}::bigint, 'active')
      RETURNING id`;
    await tx.$executeRaw`
      INSERT INTO order_items (order_id, product_id, quantity, unit_paise, seats)
      VALUES (${order.id}::int, ${input.plan_id}::int, ${input.seats}::int,
        ${plan.price_paise}::bigint, ${input.seats}::int)`;
    const paid = await charge(tx, { userId, key, amount: total, category: 'subscription',
      payee: plan.name, relatedType: 'order', relatedId: order.id });
    await tx.$executeRaw`UPDATE orders SET payment_txn_id = ${paid.id}::int WHERE id = ${order.id}::int`;
    const months = plan.billing_period === 'yearly' ? 12 : 1;
    await tx.$executeRaw`
      INSERT INTO subscriptions (user_id, product_id, order_id, billing_period, seats, starts_on,
        ends_on, auto_renew)
      VALUES (${userId}::int, ${input.plan_id}::int, ${order.id}::int, ${plan.billing_period},
        ${input.seats}::int, CURRENT_DATE,
        (CURRENT_DATE + make_interval(months => ${months}::int))::date, FALSE)`;
    await addMiles(tx, userId, Number(plan.features?.miles_bonus ?? 0), 'subscription', order.id);
    const [subscription] = await repo.mine(userId, order.id, tx);
    return { replayed: false, subscription, wallet_balance_paise: paid.wallet_balance_paise };
  }),
};
