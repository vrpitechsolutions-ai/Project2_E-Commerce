import { z } from 'zod';

export const subscribeSchema = z.object({
  plan_id: z.number().int().positive(),
  seats: z.number().int().min(1).max(500).default(1),
});
export type SubscribeInput = z.infer<typeof subscribeSchema>;
