import { Prisma, type UserAccount } from "@prisma/client";
import { settings } from "../config/env.config";
import {
  AppError,
  ConflictError,
  LockedError,
  RateLimitError,
  UnauthorizedError,
} from "../middlewares/error.middleware";
import { AuthRepository } from "../repositories/auth.repository";
import * as jwtUtils from "../utils/jwt.utils";
import * as passwordUtils from "../utils/password.utils";
import type {
  ForgotPasswordInput,
  LoginInput,
  OtpSendInput,
  OtpVerifyInput,
  RefreshTokenInput,
  RegisterInput,
  ResetPasswordInput,
  ResetValidateInput,
  SsoLoginInput,
  TokenResponse,
} from "../validators/auth.validator";

const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 30;
const IP_LOGIN_WINDOW_MINUTES = 15;
const IP_LOGIN_LIMIT = 20;
const RESET_TOKEN_MINUTES = 30;
const OTP_EXPIRE_MINUTES = 10;

export const GENERIC_RESET_MESSAGE =
  "If an account exists for this email address, we have sent a password reset link to it.";

function isUniqueConstraintError(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
}

export class AuthService {
  constructor(private readonly repo: AuthRepository) {}

  private async issueSessionTokens(
    user: UserAccount,
    message: string,
    meta?: { ipAddress?: string; userAgent?: string }
  ): Promise<TokenResponse> {
    const accessToken = jwtUtils.createAccessToken(user.userId, user.role);
    const refreshToken = jwtUtils.createRefreshToken(user.userId);
    const expiresAt = new Date(Date.now() + settings.REFRESH_TOKEN_EXPIRE_DAYS * 86_400_000);

    await this.repo.createSession({
      userId: user.userId,
      refreshTokenHash: passwordUtils.hashOpaqueToken(refreshToken),
      expiresAt,
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent?.slice(0, 255),
    });

    return {
      message,
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: "bearer",
      user: {
        id: user.userId,
        name: user.fullName,
        full_name: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    };
  }

  async register(
    payload: RegisterInput,
    meta?: { ipAddress?: string; userAgent?: string }
  ): Promise<TokenResponse> {
    if (payload.email && (await this.repo.getByEmail(payload.email))) {
      throw new ConflictError("Email is already registered.");
    }
    if (payload.phone && (await this.repo.getByPhone(payload.phone))) {
      throw new ConflictError("Phone number is already registered.");
    }
    const passwordHash = await passwordUtils.hashPassword(payload.password);
    try {
      const user = await this.repo.createUser({
        fullName: payload.full_name,
        email: payload.email ?? null,
        phone: payload.phone ?? null,
        passwordHash,
      });
      return this.issueSessionTokens(user, "Registration successful.", meta);
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new ConflictError(
          payload.phone && !payload.email
            ? "Phone number is already registered."
            : "Email is already registered."
        );
      }
      throw err;
    }
  }

  async login(
    payload: LoginInput,
    meta?: { ipAddress?: string; userAgent?: string }
  ): Promise<TokenResponse> {
    const now = new Date();
    if (meta?.ipAddress) {
      const windowStart = new Date(now.getTime() - IP_LOGIN_WINDOW_MINUTES * 60_000);
      const recentFails = await this.repo.countRecentFailedLoginsByIp(meta.ipAddress, windowStart);
      if (recentFails >= IP_LOGIN_LIMIT) {
        throw new RateLimitError("Too many login attempts. Please try again later.");
      }
    }

    const identifier = (payload.email ?? payload.phone)!;
    const invalidMessage = payload.email
      ? "Invalid email or password."
      : "Invalid phone number or password.";
    const user = payload.email
      ? await this.repo.getByEmail(payload.email)
      : await this.repo.getByPhone(payload.phone!);

    if (user?.lockedUntil && user.lockedUntil > now) {
      await this.repo.recordLoginAttempt({
        identifier,
        userId: user.userId,
        ipAddress: meta?.ipAddress,
        method: "password",
        success: false,
        reason: "locked",
      });
      throw new LockedError();
    }

    const passwordValid = user
      ? await passwordUtils.verifyPassword(payload.password, user.passwordHash)
      : false;

    if (!user || !passwordValid) {
      await this.repo.recordLoginAttempt({
        identifier,
        userId: user?.userId,
        ipAddress: meta?.ipAddress,
        method: "password",
        success: false,
        reason: user ? "bad_password" : "unknown_user",
      });
      if (user) {
        const updated = await this.repo.incrementFailedLogin(user.userId);
        if (updated.failedLoginCount >= MAX_FAILED_LOGINS) {
          await this.repo.lockUserAccount(user.userId, new Date(now.getTime() + LOCK_MINUTES * 60_000));
          await this.repo.writeAuditLog({
            userId: user.userId,
            action: "auth.account_locked",
            entityType: "user",
            entityId: user.userId,
            ipAddress: meta?.ipAddress,
            details: {
              identifier: user.email ? passwordUtils.maskEmail(user.email) : user.phone,
            },
          });
          throw new LockedError();
        }
      }
      throw new UnauthorizedError(invalidMessage);
    }

    if (!user.isActive || user.status !== "active") {
      await this.repo.recordLoginAttempt({
        identifier,
        userId: user.userId,
        ipAddress: meta?.ipAddress,
        method: "password",
        success: false,
        reason: `account_${user.status}`,
      });
      throw new UnauthorizedError(invalidMessage);
    }

    await this.repo.resetLoginFailuresAndTouch(user.userId);
    await this.repo.recordLoginAttempt({
      identifier,
      userId: user.userId,
      ipAddress: meta?.ipAddress,
      method: "password",
      success: true,
    });
    await this.repo.writeAuditLog({
      userId: user.userId,
      action: "auth.login",
      entityType: "user",
      entityId: user.userId,
      ipAddress: meta?.ipAddress,
    });

    return this.issueSessionTokens(user, "Login successful.", meta);
  }

  async ssoLogin(
    payload: SsoLoginInput,
    meta?: { ipAddress?: string; userAgent?: string }
  ): Promise<TokenResponse> {
    const verified = await jwtUtils.verifySsoIdToken(payload.provider, payload.id_token);
    const normalizedEmail = verified.email.trim().toLowerCase();
    let user = await this.repo.getByEmail(normalizedEmail);

    if (!user) {
      const fallbackName = verified.fullName?.trim() || normalizedEmail.split("@")[0] || "Sovereign Patron";
      try {
        user = await this.repo.createUser({
          fullName: fallbackName,
          email: normalizedEmail,
          passwordHash: await passwordUtils.hashPassword(`sso-${payload.provider}-managed`),
        });
      } catch (err) {
        if (isUniqueConstraintError(err)) {
          user = await this.repo.getByEmail(normalizedEmail);
        } else {
          throw err;
        }
      }
    }

    if (!user || !user.isActive || user.status !== "active") {
      throw new UnauthorizedError("User account is inactive.");
    }
    return this.issueSessionTokens(user, "SSO login successful.", meta);
  }

  async refresh(
    payload: RefreshTokenInput,
    meta?: { ipAddress?: string; userAgent?: string }
  ): Promise<TokenResponse> {
    const claims = jwtUtils.decodeToken(payload.refresh_token);
    if (claims.type !== "refresh") {
      throw new UnauthorizedError("Invalid refresh token.");
    }

    const tokenHash = passwordUtils.hashOpaqueToken(payload.refresh_token);
    const session = await this.repo.getSessionByHash(tokenHash);
    if (!session) {
      throw new UnauthorizedError("Invalid refresh token.");
    }
    if (session.revokedAt !== null) {
      await this.repo.revokeAllUserSessions(session.userId);
      await this.repo.writeAuditLog({
        userId: session.userId,
        action: "auth.refresh_reuse_detected",
        entityType: "session",
        entityId: session.id,
        ipAddress: meta?.ipAddress,
      });
      throw new UnauthorizedError("Session has been revoked. Please sign in again.");
    }
    if (session.expiresAt <= new Date()) {
      throw new UnauthorizedError("Refresh token has expired.");
    }

    const user = await this.repo.getById(claims.sub);
    if (!user || !user.isActive || user.status !== "active") {
      await this.repo.revokeSession(session.id);
      throw new UnauthorizedError("User account not found or inactive.");
    }

    await this.repo.revokeSession(session.id);
    return this.issueSessionTokens(user, "Token refreshed successfully.", meta);
  }

  async logout(refreshToken: string): Promise<void> {
    const session = await this.repo.getSessionByHash(passwordUtils.hashOpaqueToken(refreshToken));
    if (session && !session.revokedAt) {
      await this.repo.revokeSession(session.id);
    }
  }

  async logoutAll(userId: string): Promise<number> {
    return this.repo.revokeAllUserSessions(userId);
  }

  async requestPasswordReset(
    payload: ForgotPasswordInput
  ): Promise<{ message: string; dev_reset_token: string | null }> {
    const user = payload.email
      ? await this.repo.getByEmail(payload.email)
      : await this.repo.getByPhone(payload.phone!);
    if (!user || !user.isActive || user.status !== "active") {
      return { message: GENERIC_RESET_MESSAGE, dev_reset_token: null };
    }

    await this.repo.invalidateUnusedPasswordResets(user.userId);
    const rawToken = passwordUtils.generateOpaqueToken(32);
    await this.repo.createPasswordReset({
      userId: user.userId,
      tokenHash: passwordUtils.hashOpaqueToken(rawToken),
      expiresAt: new Date(Date.now() + RESET_TOKEN_MINUTES * 60_000),
    });

    return {
      message: GENERIC_RESET_MESSAGE,
      dev_reset_token: settings.ENVIRONMENT !== "production" ? rawToken : null,
    };
  }

  async validateResetToken(payload: ResetValidateInput): Promise<{ valid: boolean; email: string }> {
    const record = await this.repo.getPasswordResetByHash(passwordUtils.hashOpaqueToken(payload.token));
    if (!record || record.usedAt !== null || record.expiresAt <= new Date()) {
      throw new AppError("This reset link is invalid or has expired.", 400);
    }
    const user = await this.repo.getById(record.userId);
    if (!user || !user.isActive || user.status !== "active") {
      throw new AppError("This reset link is invalid or has expired.", 400);
    }
    return { valid: true, email: user.email ? passwordUtils.maskEmail(user.email) : (user.phone ?? "") };
  }

  async resetPassword(
    payload: ResetPasswordInput,
    meta?: { ipAddress?: string }
  ): Promise<{ message: string }> {
    const record = await this.repo.getPasswordResetByHash(passwordUtils.hashOpaqueToken(payload.token));
    if (!record || record.usedAt !== null || record.expiresAt <= new Date()) {
      throw new AppError("This reset link is invalid or has expired.", 400);
    }
    const user = await this.repo.getById(record.userId);
    if (!user || !user.isActive || user.status !== "active") {
      throw new AppError("This reset link is invalid or has expired.", 400);
    }

    if (await passwordUtils.verifyPassword(payload.new_password, user.passwordHash)) {
      throw new AppError("New password must be different from your current password.", 422);
    }

    const newHash = await passwordUtils.hashPassword(payload.new_password);
    await this.repo.updatePasswordAndUnlock(user.userId, newHash);
    await this.repo.markPasswordResetUsed(record.id);
    await this.repo.invalidateUnusedPasswordResets(user.userId);
    await this.repo.revokeAllUserSessions(user.userId);
    await this.repo.writeAuditLog({
      userId: user.userId,
      action: "password.reset_completed",
      entityType: "user",
      entityId: user.userId,
      ipAddress: meta?.ipAddress,
    });

    return { message: "Password updated. Please sign in with your new password." };
  }

  async sendOtp(payload: OtpSendInput): Promise<{ message: string; dev_otp: string | null }> {
    const user = await this.repo.getByEmail(payload.email);
    await this.repo.invalidateUnusedOtps(payload.email, payload.purpose);

    const code = passwordUtils.generateOtpCode();
    await this.repo.createOtpCode({
      userId: user?.userId,
      identifier: payload.email,
      purpose: payload.purpose,
      codeHash: passwordUtils.hashOpaqueToken(code),
      expiresAt: new Date(Date.now() + OTP_EXPIRE_MINUTES * 60_000),
    });

    return {
      message: "If eligible, a 6-digit verification code has been sent.",
      dev_otp: settings.ENVIRONMENT !== "production" ? code : null,
    };
  }

  async verifyOtp(
    payload: OtpVerifyInput,
    meta?: { ipAddress?: string; userAgent?: string }
  ): Promise<{ message: string; verified: boolean; tokens?: TokenResponse }> {
    const record = await this.repo.getLatestUnusedOtp(payload.email, payload.purpose);
    if (!record || record.expiresAt <= new Date() || record.attempts >= record.maxAttempts) {
      throw new UnauthorizedError("OTP is invalid or expired.");
    }

    const incomingHash = passwordUtils.hashOpaqueToken(payload.code);
    if (record.codeHash !== incomingHash) {
      await this.repo.incrementOtpAttempts(record.id);
      throw new UnauthorizedError("OTP is invalid or expired.");
    }

    await this.repo.markOtpUsed(record.id);

    if (payload.purpose === "login") {
      const user = await this.repo.getByEmail(payload.email);
      if (!user || !user.isActive || user.status !== "active") {
        throw new UnauthorizedError("User account not found or inactive.");
      }
      return {
        message: "OTP verified successfully.",
        verified: true,
        tokens: await this.issueSessionTokens(user, "Login successful.", meta),
      };
    }

    return { message: "OTP verified successfully.", verified: true };
  }
}
