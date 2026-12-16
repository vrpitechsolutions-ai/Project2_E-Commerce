import { Prisma, type UserAccount } from "@prisma/client";
import { ConflictError, UnauthorizedError } from "../../core/exceptions";
import * as security from "../../core/security";
import { AuthRepository } from "./auth.repository";
import type {
  LoginInput,
  RefreshTokenInput,
  RegisterInput,
  SsoLoginInput,
  TokenResponse,
} from "./auth.schemas";

function isUniqueConstraintError(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
}

export class AuthService {
  constructor(private readonly repo: AuthRepository) {}

  private buildTokens(user: UserAccount): TokenResponse {
    return {
      access_token: security.createAccessToken(user.id, user.role),
      refresh_token: security.createRefreshToken(user.id),
      token_type: "bearer",
    };
  }

  async register(payload: RegisterInput): Promise<TokenResponse> {
    if (await this.repo.getByEmail(payload.email)) {
      throw new ConflictError("Email is already registered.");
    }
    const passwordHash = await security.hashPassword(payload.password);
    try {
      const user = await this.repo.createUser({
        fullName: payload.full_name,
        email: payload.email,
        passwordHash,
      });
      return this.buildTokens(user);
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new ConflictError("Email is already registered.");
      }
      throw err;
    }
  }

  async login(payload: LoginInput): Promise<TokenResponse> {
    const user = await this.repo.getByEmail(payload.email);
    if (!user || !user.isActive || !(await security.verifyPassword(payload.password, user.passwordHash))) {
      throw new UnauthorizedError("Invalid email or password.");
    }
    return this.buildTokens(user);
  }

  async ssoLogin(payload: SsoLoginInput): Promise<TokenResponse> {
    const verified = await security.verifySsoIdToken(payload.provider, payload.id_token);
    const normalizedEmail = verified.email.trim().toLowerCase();
    let user = await this.repo.getByEmail(normalizedEmail);

    if (!user) {
      const fallbackName = verified.fullName?.trim() || normalizedEmail.split("@")[0] || "Sovereign Patron";
      try {
        user = await this.repo.createUser({
          fullName: fallbackName,
          email: normalizedEmail,
          passwordHash: await security.hashPassword(`sso-${payload.provider}-managed`),
        });
      } catch (err) {
        if (isUniqueConstraintError(err)) {
          user = await this.repo.getByEmail(normalizedEmail);
        } else {
          throw err;
        }
      }
    }

    if (!user || !user.isActive) {
      throw new UnauthorizedError("User account is inactive.");
    }
    return this.buildTokens(user);
  }

  async refresh(payload: RefreshTokenInput): Promise<TokenResponse> {
    const claims = security.decodeToken(payload.refresh_token);
    if (claims.type !== "refresh") {
      throw new UnauthorizedError("Invalid refresh token.");
    }
    const user = await this.repo.getById(claims.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedError("User account not found or inactive.");
    }
    return this.buildTokens(user);
  }
}
