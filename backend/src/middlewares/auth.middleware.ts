import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/database.config";
import { AuthRepository } from "../repositories/auth.repository";
import { decodeToken } from "../utils/jwt.utils";
import { asyncHandler, ForbiddenError, UnauthorizedError } from "./error.middleware";

const authRepository = new AuthRepository(prisma);

export const requireAuth = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  void res;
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
  const user = await authRepository.getById(claims.sub);
  if (!user || !user.isActive || user.status !== "active") {
    throw new UnauthorizedError("User account not found or inactive.");
  }
  req.currentUser = user;
  next();
});

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  void res;
  if (!req.currentUser || req.currentUser.role !== "admin") {
    throw new ForbiddenError("Admin role required.");
  }
  next();
}
