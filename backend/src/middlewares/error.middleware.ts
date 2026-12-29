import type { NextFunction, Request, RequestHandler, Response } from "express";
import { logger } from "../config/logger.config";

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Invalid credentials or token.") {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Admin privileges required.") {
    super(message, 403);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Resource conflict.") {
    super(message, 409);
  }
}

export class LockedError extends AppError {
  constructor(message = "Too many wrong attempts. Your account is locked temporarily.") {
    super(message, 423);
  }
}

export class RateLimitError extends AppError {
  constructor(message = "Too many requests. Please slow down.") {
    super(message, 429);
  }
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void {
  void req;
  void next;
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ detail: err.message });
    return;
  }
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ detail: "Invalid JSON payload." });
    return;
  }
  logger.error({ err }, "Unhandled error");
  res.status(500).json({ detail: "Internal server error." });
}
