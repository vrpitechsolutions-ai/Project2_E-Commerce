// Shape of the data coming into the API. Anything else is rejected with 422 validation_error.
import { z } from 'zod';

const text = (max) =>
  z
    .string({ required_error: 'Field required', invalid_type_error: 'Must be text' })
    .min(1, 'Cannot be empty')
    .max(max, `Use at most ${max} characters`);

export const loginSchema = z.object({ identifier: text(254), password: text(128) });

export const refreshSchema = z.object({
  refresh_token: z.string({ required_error: 'Field required' }).min(10, 'Too short').max(200, 'Too long'),
});

export const forgotSchema = z.object({ email: text(254) });

export const tokenSchema = z.object({
  token: z.string({ required_error: 'Field required' }).min(10, 'Too short').max(200, 'Too long'),
});

export const resetSchema = z
  .object({
    token: z.string({ required_error: 'Field required' }).min(10, 'Too short').max(200, 'Too long'),
    new_password: text(128),
    confirm_password: text(128),
  })
  .superRefine((value, ctx) => {
    if (value.new_password !== value.confirm_password) {
      ctx.addIssue({ code: 'custom', path: ['confirm_password'], message: 'Passwords do not match' });
    }
  });

/** Express middleware: validates req.body and replaces it with the clean data. */
export const validate = (schema) => (req, res, next) => {
  req.body = schema.parse(req.body ?? {});
  next();
};
