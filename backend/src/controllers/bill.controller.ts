import { billService as service } from '../services/bill.service';
import * as v from '../validators/bill.validator';
import { idSchema, idempotencyKeySchema } from '../validators/flight.validator';
import { handle } from './flight.controller';

export const billController = {
  categories: handle(async (_req, userId) => service.categories(userId)),
  billers: handle(async (req) => {
    const q = v.billerQuerySchema.parse(req.query);
    return service.billers(q.category ?? null, q.q ?? null);
  }),
  fetch: handle(async (req, userId) => {
    const body = v.fetchBillSchema.parse(req.body);
    return service.fetch(userId, body.biller_id, body.consumer_number);
  }),
  upcoming: handle(async (_req, userId) => service.upcoming(userId)),
  history: handle(async (_req, userId) => service.history(userId)),
  pay: handle(async (req, userId) => service.pay(userId, idSchema.parse(req.params.id),
    idempotencyKeySchema.parse(req.header('Idempotency-Key')))),
  autopay: handle(async (_req, userId) => service.autopay(userId)),
  setAutopay: handle(async (req, userId) => {
    const body = v.autopaySchema.parse(req.body);
    return service.setAutopay(userId, body.enabled, body.limit_paise);
  }),
};
