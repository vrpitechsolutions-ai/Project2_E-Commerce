
import type { Request, Response, NextFunction } from "express";

export function serviceUserMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.currentUser?.userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  next();
}
