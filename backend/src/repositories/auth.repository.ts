import type { OtpCode, PasswordResetToken, PrismaClient, Session, UserAccount } from "@prisma/client";
import type { OtpPurpose, UserRole } from "../enums/user-role.enum";

export class AuthRepository {
  constructor(private readonly db: PrismaClient) {}

  async getByEmail(email: string): Promise<UserAccount | null> {
    return this.db.userAccount.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
  }

  async getByPhone(phone: string): Promise<UserAccount | null> {
    return this.db.userAccount.findUnique({
      where: { phone: phone.trim() },
    });
  }

  async getById(userId: string): Promise<UserAccount | null> {
    return this.db.userAccount.findUnique({
      where: { userId },
    });
  }

  async createUser(params: {
    fullName: string;
    email?: string | null;
    phone?: string | null;
    passwordHash: string;
    role?: UserRole;
  }): Promise<UserAccount> {
    const roleName = params.role ?? "client";
    const roleRecord = await this.db.role.findUnique({ where: { name: roleName } });
    return this.db.userAccount.create({
      data: {
        fullName: params.fullName.trim(),
        email: params.email ? params.email.trim().toLowerCase() : null,
        phone: params.phone ? params.phone.trim() : null,
        passwordHash: params.passwordHash,
        role: roleName,
        roleId: roleRecord?.id,
      },
    });
  }

  async incrementFailedLogin(userId: string): Promise<UserAccount> {
    return this.db.userAccount.update({
      where: { userId },
      data: { failedLoginCount: { increment: 1 } },
    });
  }

  async lockUserAccount(userId: string, lockedUntil: Date): Promise<void> {
    await this.db.userAccount.update({
      where: { userId },
      data: { lockedUntil, failedLoginCount: 0 },
    });
  }

  async resetLoginFailuresAndTouch(userId: string): Promise<void> {
    await this.db.userAccount.update({
      where: { userId },
      data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
    });
  }

  async updatePasswordAndUnlock(userId: string, passwordHash: string): Promise<void> {
    await this.db.userAccount.update({
      where: { userId },
      data: { passwordHash, failedLoginCount: 0, lockedUntil: null },
    });
  }

  async createSession(params: {
    userId: string;
    refreshTokenHash: string;
    expiresAt: Date;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<Session> {
    return this.db.session.create({
      data: {
        ...params,
        device: params.userAgent?.slice(0, 120) || null,
        lastSeenAt: new Date(),
      },
    });
  }

  async getSessionByHash(refreshTokenHash: string): Promise<Session | null> {
    return this.db.session.findUnique({
      where: { refreshTokenHash },
    });
  }

  async revokeSession(sessionId: string): Promise<void> {
    await this.db.session.update({
      where: { id: sessionId },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAllUserSessions(userId: string): Promise<number> {
    const res = await this.db.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return res.count;
  }

  async invalidateUnusedPasswordResets(userId: string): Promise<void> {
    await this.db.passwordResetToken.updateMany({
      where: { userId, usedAt: null },
      data: { usedAt: new Date() },
    });
  }

  async createPasswordReset(params: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<PasswordResetToken> {
    return this.db.passwordResetToken.create({ data: params });
  }

  async getPasswordResetByHash(tokenHash: string): Promise<PasswordResetToken | null> {
    return this.db.passwordResetToken.findUnique({ where: { tokenHash } });
  }

  async markPasswordResetUsed(resetId: string): Promise<void> {
    await this.db.passwordResetToken.update({
      where: { id: resetId },
      data: { usedAt: new Date() },
    });
  }

  async invalidateUnusedOtps(identifier: string, purpose: OtpPurpose): Promise<void> {
    await this.db.otpCode.updateMany({
      where: { identifier: identifier.trim().toLowerCase(), purpose, usedAt: null },
      data: { usedAt: new Date() },
    });
  }

  async createOtpCode(params: {
    userId?: string;
    identifier: string;
    purpose: OtpPurpose;
    codeHash: string;
    expiresAt: Date;
  }): Promise<OtpCode> {
    return this.db.otpCode.create({
      data: {
        ...params,
        identifier: params.identifier.trim().toLowerCase(),
      },
    });
  }

  async getLatestUnusedOtp(identifier: string, purpose: OtpPurpose): Promise<OtpCode | null> {
    return this.db.otpCode.findFirst({
      where: { identifier: identifier.trim().toLowerCase(), purpose, usedAt: null },
      orderBy: { createdAt: "desc" },
    });
  }

  async incrementOtpAttempts(otpId: string): Promise<OtpCode> {
    return this.db.otpCode.update({
      where: { id: otpId },
      data: { attempts: { increment: 1 } },
    });
  }

  async markOtpUsed(otpId: string): Promise<void> {
    await this.db.otpCode.update({
      where: { id: otpId },
      data: { usedAt: new Date() },
    });
  }

  async countRecentFailedLoginsByIp(ipAddress: string, since: Date): Promise<number> {
    return this.db.loginAttempt.count({
      where: { ipAddress, success: false, createdAt: { gt: since } },
    });
  }

  async recordLoginAttempt(params: {
    identifier: string;
    userId?: string;
    ipAddress?: string;
    method?: string;
    success: boolean;
    reason?: string;
  }): Promise<void> {
    await this.db.loginAttempt.create({
      data: {
        ...params,
        identifier: params.identifier.trim().toLowerCase(),
      },
    });
  }

  async writeAuditLog(params: {
    userId?: string;
    action: string;
    entityType?: string;
    entityId?: string;
    ipAddress?: string;
    details?: Record<string, unknown>;
  }): Promise<void> {
    const user = params.userId
      ? await this.db.userAccount.findUnique({
          where: { userId: params.userId },
          select: { userId: true, role: true },
        })
      : null;

    await this.db.auditLog.create({
      data: {
        userId: user?.userId ?? null,
        userRole: user?.role ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId,
        ipAddress: params.ipAddress,
        detailsJson: params.details ? JSON.stringify(params.details) : null,
      },
    });
  }
}
