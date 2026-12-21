// The ONE Prisma client for the whole backend:  import { prisma } from '../database/prisma';
//
// Money columns are BigInt (paise). Prisma returns them as JavaScript bigint:
//   const rupees = Number(row.amount_paise) / 100;     // fine for display
// bigint cannot go straight into JSON, so convert it first (e.g. amount.toString()).
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? new PrismaClient({ log: ['warn', 'error'] });

// Re-use the same client when the dev server hot-reloads.
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
