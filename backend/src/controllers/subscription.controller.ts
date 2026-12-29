import { subscriptionService as service } from '../services/subscription.service';
import { idempotencyKeySchema } from '../validators/flight.validator';
import { subscribeSchema } from '../validators/subscription.validator';
import { handle } from './flight.controller';

export const subscriptionController = {
  plans: handle(async () => service.plans()),
  mine: handle(async (_req, userId) => service.mine(userId)),
  subscribe: handle(async (req, userId) => service.subscribe(userId,
    idempotencyKeySchema.parse(req.header('Idempotency-Key')), subscribeSchema.parse(req.body))),
};
