import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { settings } from "./config";
import { UnauthorizedError } from "./exceptions";

export interface TokenClaims extends JwtPayload {
  sub: string;
  role?: string;
  type: "access" | "refresh";
}

export interface VerifiedSsoIdentity {
  email: string;
  fullName?: string;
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

export async function verifySsoIdToken(
  provider: "google" | "apple",
  idToken: string
): Promise<VerifiedSsoIdentity> {
  try {
    if (provider === "google") {
      const res = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
      );
      if (!res.ok) {
        throw new UnauthorizedError("Invalid Google ID token.");
      }
      const data = (await res.json()) as {
        email?: string;
        email_verified?: boolean | string;
        name?: string;
        aud?: string;
        iss?: string;
      };
      const isVerified = data.email_verified === true || data.email_verified === "true";
      const validIssuer =
        data.iss === "accounts.google.com" || data.iss === "https://accounts.google.com";
      const validAudience = !settings.GOOGLE_CLIENT_ID || data.aud === settings.GOOGLE_CLIENT_ID;

      if (!data.email || !isVerified || !validIssuer || !validAudience) {
        throw new UnauthorizedError("Unverified Google ID token.");
      }
      return { email: data.email.trim().toLowerCase(), fullName: data.name?.trim() };
    }

    const decodedHeader = jwt.decode(idToken, { complete: true });
    const kid = decodedHeader && typeof decodedHeader === "object" ? decodedHeader.header.kid : undefined;
    if (!kid) {
      throw new UnauthorizedError("Invalid Apple ID token header.");
    }

    const keysRes = await fetch("https://appleid.apple.com/auth/keys");
    if (!keysRes.ok) {
      throw new UnauthorizedError("Unable to fetch Apple public keys.");
    }
    const { keys } = (await keysRes.json()) as { keys?: Array<Record<string, unknown> & { kid?: string }> };
    const jwk = keys?.find((k) => k.kid === kid);
    if (!jwk) {
      throw new UnauthorizedError("Apple signing key not found.");
    }

    const publicKey = crypto.createPublicKey({ key: jwk as crypto.JsonWebKey, format: "jwk" });
    const claims = jwt.verify(idToken, publicKey, {
      algorithms: ["RS256"],
      issuer: "https://appleid.apple.com",
      ...(settings.APPLE_CLIENT_ID ? { audience: settings.APPLE_CLIENT_ID } : {}),
    }) as JwtPayload & { email?: string; email_verified?: boolean | string };

    if (!claims.email) {
      throw new UnauthorizedError("Apple ID token missing email claim.");
    }
    return { email: claims.email.trim().toLowerCase() };
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      throw err;
    }
    throw new UnauthorizedError("Invalid or expired SSO token.");
  }
}
