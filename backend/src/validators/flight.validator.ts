import { z } from 'zod';

const airport = z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, 'Use a 3 letter airport code');
const cabin = z.enum(['first_suite', 'business', 'premium_jet']).default('first_suite');
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

export const searchSchema = z.object({
  origin: airport, destination: airport, date: day, cabin,
  sort: z.enum(['fastest', 'cheapest']).default('fastest'),
});
export const calendarSchema = z.object({ origin: airport, destination: airport, from: day, cabin });
export const idSchema = z.string().regex(/^[1-9]\d{0,8}$/, 'Invalid id').transform(Number);
export const idempotencyKeySchema = z.string({ message: 'Idempotency-Key header is required' })
  .regex(/^[A-Za-z0-9-]{8,64}$/, 'Idempotency-Key must be 8-64 letters, numbers or dashes');
export const bookingSchema = z.object({
  flight_id: z.number().int().positive(),
  seat_no: z.string().trim().toUpperCase().regex(/^\d{1,2}[A-K]$/, 'Invalid seat'),
  trip_type: z.literal('one_way').default('one_way'), // return legs are not priced yet
  ground_services: z.array(z.enum(['chauffeur', 'lounge_meet', 'fast_track'])).max(3).default([]),
});
export type BookingInput = z.infer<typeof bookingSchema>;
