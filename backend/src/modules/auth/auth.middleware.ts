import type { UserAccount } from "@prisma/client";
import type { NextFunction, Request, Response } from "express";
import { asyncHandler, ForbiddenError, UnauthorizedError } from "../../core/exceptions";
import { decodeToken } from "../../core/security";
import { prisma } from "../../db/client";
import { AuthRepository } from "./auth.repository";

export interface AuthenticatedRequest extends Request {
  currentUser?: UserAccount;
}

export const requireAuth = asyncHandler(async (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new UnauthorizedError("Missing Bearer token.");
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new UnauthorizedError("Missing Bearer token.");
  }
  const claims = decodeToken(token);
  if (claims.type !== "access") {
    throw new UnauthorizedError("Invalid access token.");
  }
  const user = await new AuthRepository(prisma).getById(claims.sub);
  if (!user || !user.isActive) {
    throw new UnauthorizedError("User account not found or inactive.");
  }
  req.currentUser = user;
  next();
});

export function requireAdmin(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  if (!req.currentUser || req.currentUser.role !== "admin") {
    throw new ForbiddenError("Admin role required.");
  }
  next();
}
