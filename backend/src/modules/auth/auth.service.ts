import type { UserAccount } from "@prisma/client";
import { ConflictError, UnauthorizedError } from "../../core/exceptions";
import {
  createAccessToken,
  createRefreshToken,
  decodeToken,
  hashPassword,
  verifyPassword,
} from "../../core/security";
import { AuthRepository } from "./auth.repository";
import type {
  LoginInput,
  RefreshTokenInput,
  RegisterInput,
  SsoLoginInput,
  TokenResponse,
} from "./auth.schemas";

export class AuthService {
  constructor(private readonly repo: AuthRepository) {}

  private buildTokens(user: UserAccount): TokenResponse {
    return {
      access_token: createAccessToken(user.id, user.role),
      refresh_token: createRefreshToken(user.id),
      token_type: "bearer",
    };
  }

  async register(payload: RegisterInput): Promise<TokenResponse> {
    if (await this.repo.getByEmail(payload.email)) {
      throw new ConflictError("Email is already registered.");
    }
    const passwordHash = await hashPassword(payload.password);
    const user = await this.repo.createUser({
      fullName: payload.full_name,
      email: payload.email,
      passwordHash,
    });
    return this.buildTokens(user);
  }

  async login(payload: LoginInput): Promise<TokenResponse> {
    const user = await this.repo.getByEmail(payload.email);
    if (!user || !user.isActive || !(await verifyPassword(payload.password, user.passwordHash))) {
      throw new UnauthorizedError("Invalid email or password.");
    }
    return this.buildTokens(user);
  }

  async ssoLogin(payload: SsoLoginInput): Promise<TokenResponse> {
    let user = await this.repo.getByEmail(payload.email);
    if (!user) {
      user = await this.repo.createUser({
        fullName: payload.full_name,
        email: payload.email,
        passwordHash: await hashPassword(`sso-${payload.provider}-managed`),
      });
    } else if (!user.isActive) {
      throw new UnauthorizedError("User account is inactive.");
    }
    return this.buildTokens(user);
  }

  async refresh(payload: RefreshTokenInput): Promise<TokenResponse> {
    const claims = decodeToken(payload.refresh_token);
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
