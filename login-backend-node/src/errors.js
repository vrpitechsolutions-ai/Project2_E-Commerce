// One error format for the whole API, so the front end can handle every error the same way:
//   { "error": { "code": "invalid_credentials", "message": "..." } }
import { ZodError } from 'zod';

export class ApiError extends Error {
  constructor(status, code, message, { headers = {}, ...extra } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.headers = headers;
    this.extra = extra;
  }
}

export const apiError = (status, code, message, options) => new ApiError(status, code, message, options);

export function zodToFields(error) {
  return error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
}

// eslint-disable-next-line no-unused-vars
export function errorMiddleware(err, req, res, _next) {
  if (err instanceof ApiError) {
    res.set(err.headers);
    return res.status(err.status).json({ error: { code: err.code, message: err.message, ...err.extra } });
  }
  if (err instanceof ZodError) {
    return res.status(422).json({
      error: { code: 'validation_error', message: 'Please check the highlighted fields', fields: zodToFields(err) },
    });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(422).json({
      error: {
        code: 'validation_error',
        message: 'Please check the highlighted fields',
        fields: [{ field: '', message: 'The request body is not valid JSON' }],
      },
    });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: { code: 'payload_too_large', message: 'Request is too large' } });
  }
  console.error(err);
  return res.status(500).json({ error: { code: 'internal_error', message: 'Something went wrong. Please try again.' } });
}

export function notFound(req, res) {
  res.status(404).json({ error: { code: 'not_found', message: 'Not found' } });
}
