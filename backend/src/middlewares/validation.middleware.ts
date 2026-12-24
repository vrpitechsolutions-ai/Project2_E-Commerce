import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodSchema } from "zod";

/** Validate req.body with Zod and return HTTP 422 on invalid input. */
export function validateBody<T>(schema: ZodSchema<T>): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(422).json({
        detail: result.error.issues.map((issue) => ({
          loc: ["body", ...issue.path],
          msg: issue.message,
          type: issue.code,
        })),
      });
      return;
    }
    req.body = result.data;
    next();
  };
}
