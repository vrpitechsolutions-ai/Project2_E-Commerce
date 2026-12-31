import type { PrismaClient, UserAccount } from "@prisma/client";

type QueryClient = Pick<PrismaClient, "$queryRaw">;

export type UserBridgeInput = Pick<
  UserAccount,
  "id" | "userId" | "fullName" | "email" | "phone"
>;

/**
 * Resolves the integer user_id expected by a domain table (e.g. `orders`,
 * `subscriptions`, `tickets`).
 *
 * - On databases built from Prisma migrations alone, those FKs reference
 *   `user_accounts(id)`, so we return `user.id`.
 * - On databases built from the team's 77-table `database/schema.sql`, those
 *   FKs reference `users(id)`, so we look up (or lazily provision) the
 *   matching row in `public.users`, following `bankAccount.repository.ts`.
 */
export async function resolveDomainUserId(
  db: QueryClient,
  tableName: "orders" | "subscriptions" | "tickets",
  user: UserBridgeInput
): Promise<number> {
  const fkRows = await db.$queryRaw<Array<{ target_table: string }>>`
    SELECT cl.relname AS target_table
    FROM pg_constraint con
    INNER JOIN pg_class src ON src.oid = con.conrelid
    INNER JOIN pg_class cl ON cl.oid = con.confrelid
    INNER JOIN pg_attribute att
      ON att.attrelid = con.conrelid
     AND att.attnum = con.conkey[1]
    WHERE src.relname = ${tableName}
      AND att.attname = 'user_id'
      AND con.contype = 'f'
    LIMIT 1
  `;

  const targetTable = fkRows[0]?.target_table;
  if (targetTable !== "users") {
    return user.id;
  }

  const email = user.email && user.email.trim().length > 0 ? user.email.trim() : null;
  const phone = user.phone && user.phone.trim().length > 0 ? user.phone.trim() : null;
  const publicId = `APP-${user.userId}`;

  const existing = email
    ? await db.$queryRaw<Array<{ id: number }>>`
        SELECT id FROM public.users
        WHERE lower(email) = lower(${email}) OR public_id = ${publicId}
        LIMIT 1
      `
    : phone
      ? await db.$queryRaw<Array<{ id: number }>>`
          SELECT id FROM public.users
          WHERE phone = ${phone} OR public_id = ${publicId}
          LIMIT 1
        `
      : await db.$queryRaw<Array<{ id: number }>>`
          SELECT id FROM public.users
          WHERE public_id = ${publicId}
          LIMIT 1
        `;

  if (existing[0]) {
    return Number(existing[0].id);
  }

  const created = await db.$queryRaw<Array<{ id: number }>>`
    INSERT INTO public.users (public_id, role_id, full_name, email, phone)
    SELECT
      ${publicId},
      COALESCE(
        (SELECT r.id FROM public.roles r WHERE r.name = 'member' LIMIT 1),
        (SELECT r.id FROM public.roles r ORDER BY r.id ASC LIMIT 1)
      ),
      ${user.fullName},
      ${email},
      ${phone}
    ON CONFLICT (public_id) DO UPDATE SET full_name = EXCLUDED.full_name
    RETURNING id
  `;

  if (!created[0]) {
    throw new Error(`Unable to provision matching users row for ${publicId}.`);
  }
  return Number(created[0].id);
}
