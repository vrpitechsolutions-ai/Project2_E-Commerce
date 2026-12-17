import type { UserAccount } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      currentUser?: UserAccount;
    }
  }
}

export {};
