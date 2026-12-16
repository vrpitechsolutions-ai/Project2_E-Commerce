import type { PrismaClient, UserAccount } from "@prisma/client";

export type UserRole = "client" | "admin";

export class AuthRepository {
  constructor(private readonly db: PrismaClient) {}

  async getByEmail(email: string): Promise<UserAccount | null> {
    return this.db.userAccount.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
  }

  async getById(id: string): Promise<UserAccount | null> {
    return this.db.userAccount.findUnique({
      where: { id },
    });
  }

  async createUser(params: {
    fullName: string;
    email: string;
    passwordHash: string;
    role?: UserRole;
  }): Promise<UserAccount> {
    return this.db.userAccount.create({
      data: {
        fullName: params.fullName.trim(),
        email: params.email.trim().toLowerCase(),
        passwordHash: params.passwordHash,
        role: params.role ?? "client",
      },
    });
  }
}
