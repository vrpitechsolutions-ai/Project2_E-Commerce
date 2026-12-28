import type { NextFunction, Request, Response } from "express";
import { settings } from "../config/env.config";
import { RateLimitError } from "./error.middleware";

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  message?: string;
}

/**
 * In-memory per-IP sliding-window rate limiter for public auth endpoints.
 */
export function createRateLimiter(options: RateLimitOptions) {
  const hits = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction): void => {
    void res;
    if (settings.ENVIRONMENT === "test") {
      next();
      return;
    }

    const key = req.ip || "unknown";
    const now = Date.now();
    const cutoff = now - options.windowMs;
    const recent = (hits.get(key) ?? []).filter((ts) => ts > cutoff);

    if (recent.length >= options.maxRequests) {
      throw new RateLimitError(options.message ?? "Too many requests. Please try again later.");
    }

    recent.push(now);
    hits.set(key, recent);
    next();
  };
}
