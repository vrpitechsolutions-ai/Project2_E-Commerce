import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { flightService as service } from '../services/flight.service';
import { PaymentError, payerId } from '../services/payment.service';
import * as v from '../validators/flight.validator';

// Also used by the subscription controller
export const handle = (work: (req: Request, userId: number) => Promise<any>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.currentUser) throw new PaymentError(401, 'Unauthorized');
      const data = await work(req, await payerId(req.currentUser));
      res.status(data?.replayed === false ? 201 : 200).json({ success: true, data });
    } catch (e) {
      if (e instanceof ZodError) return res.status(422).json({ success: false, errors: e.issues });
      if (e instanceof PaymentError)
        return res.status(e.statusCode).json({ success: false, message: e.message });
      next(e);
    }
  };

export const flightController = {
  search: handle(async (req) => {
    const q = v.searchSchema.parse(req.query);
    return service.search(q.origin, q.destination, q.date, q.cabin, q.sort);
  }),
  calendar: handle(async (req) => {
    const q = v.calendarSchema.parse(req.query);
    return service.calendar(q.origin, q.destination, q.from, q.cabin);
  }),
  seats: handle(async (req) => service.seats(v.idSchema.parse(req.params.id))),
  bookings: handle(async (_req, userId) => service.bookings(userId)),
  book: handle(async (req, userId) => service.book(userId,
    v.idempotencyKeySchema.parse(req.header('Idempotency-Key')), v.bookingSchema.parse(req.body))),
};
