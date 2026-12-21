// Loads the essential data: roles, KYC tiers, membership tiers (src/modules/01-reference/*/essential.sql).
// Run with:  npx prisma db seed     or     npm run db:seed
// npm run db:setup already does this. Use this only on a database made with db:setup:schema-only.
// It fails if the rows are already there.
import { createClient } from '../src/database/connection';
import { loadEssential } from '../src/database/runner';

async function main() {
  const client = createClient();
  await client.connect();
  try {
    await loadEssential(client);
    console.log('Loaded the essential data (roles, KYC tiers, membership tiers).');
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
