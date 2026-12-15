import bcrypt from "bcryptjs";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { settings } from "./config";
import { UnauthorizedError } from "./exceptions";

export interface TokenClaims extends JwtPayload {
  sub: string;
  role?: string;
  type: "access" | "refresh";
}

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, 12);
}

export async function verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(plainPassword, hashedPassword);
}

export function createAccessToken(subject: string, role: string, extra?: Record<string, unknown>): string {
  const options: SignOptions = {
    algorithm: settings.JWT_ALGORITHM as jwt.Algorithm,
    expiresIn: `${settings.ACCESS_TOKEN_EXPIRE_MINUTES}m`,
  };
  return jwt.sign({ sub: subject, role, type: "access", ...extra }, settings.JWT_SECRET_KEY, options);
}

export function createRefreshToken(subject: string): string {
  const options: SignOptions = {
    algorithm: settings.JWT_ALGORITHM as jwt.Algorithm,
    expiresIn: `${settings.REFRESH_TOKEN_EXPIRE_DAYS}d`,
  };
  return jwt.sign({ sub: subject, type: "refresh" }, settings.JWT_SECRET_KEY, options);
}

export function decodeToken(token: string): TokenClaims {
  try {
    const decoded = jwt.verify(token, settings.JWT_SECRET_KEY, {
      algorithms: [settings.JWT_ALGORITHM as jwt.Algorithm],
    });
    if (typeof decoded === "string" || !decoded.sub) {
      throw new UnauthorizedError("Token is invalid or expired.");
    }
    return decoded as TokenClaims;
  } catch {
    throw new UnauthorizedError("Token is invalid or expired.");
  }
}
