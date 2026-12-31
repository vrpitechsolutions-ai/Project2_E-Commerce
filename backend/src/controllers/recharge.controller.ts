import { rechargeService as service } from '../services/recharge.service';
import { idSchema, idempotencyKeySchema } from '../validators/flight.validator';
import * as v from '../validators/recharge.validator';
import { handle } from './flight.controller';

export const rechargeController = {
  operators: handle(async (req) => service.operators(v.operatorQuerySchema.parse(req.query).type ?? null)),
  lines: handle(async (_req, userId) => service.lines(userId)),
  addLine: handle(async (req, userId) => service.addLine(userId, v.lineSchema.parse(req.body))),
  changeOperator: handle(async (req, userId) => service.changeOperator(userId,
    idSchema.parse(req.params.id), v.operatorChangeSchema.parse(req.body).operator_id)),
  plans: handle(async (req, userId) => {
    const { line_id, ...filter } = v.planQuerySchema.parse(req.query);
    return service.plans(userId, line_id, filter);
  }),
  quote: handle(async (req, userId) => service.quote(userId, v.quoteSchema.parse(req.body))),
  pay: handle(async (req, userId) => service.pay(userId,
    idempotencyKeySchema.parse(req.header('Idempotency-Key')), v.quoteSchema.parse(req.body))),
  history: handle(async (_req, userId) => service.history(userId)),
};
