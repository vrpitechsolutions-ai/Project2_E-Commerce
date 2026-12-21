// Builds the database:
//   npm run db:setup               tables + essential data only (roles, tiers). Clean, no fake users.
//   npm run db:setup:demo          tables + essential data + fictional demo data
//   npm run db:setup:schema-only   tables only (empty, even roles)
//   npm run db:reset               DELETES everything, rebuilds clean
//   npm run db:reset:demo          DELETES everything, rebuilds with demo data
import { createClient } from './connection';
import { buildSchema, countCategories, countTables, dropEverything, loadEssential } from './runner';

async function main() {
  const args = new Set(process.argv.slice(2));
  const client = createClient();
  try {
    await client.connect();
  } catch (err) {
    console.error(`Could not connect to PostgreSQL: ${(err as Error).message}`);
    console.error('Check that PostgreSQL is running, the database exists, and DATABASE_URL has the right password.');
    process.exit(1);
  }

  try {
    const { rows } = await client.query('SELECT current_database() AS db');
    const db: string = rows[0].db;

    if (args.has('--reset')) {
      if (!args.has('--yes') || process.env.APP_ENV === 'production') {
        console.error('Reset refused (needs --yes, and never runs when APP_ENV=production).');
        process.exit(1);
      }
      console.log(`Deleting everything in database "${db}" ...`);
      await dropEverything(client);
    } else if ((await countTables(client)) > 0) {
      console.error(`Database "${db}" already has tables, so nothing was changed.`);
      console.error('Run "npm run db:reset" if you want to delete everything and start again.');
      process.exit(1);
    }

    await buildSchema(client);
    console.log(`Created ${await countTables(client)} tables in ${await countCategories(client)} categories in "${db}".`);

    if (!args.has('--no-seed')) {
      await loadEssential(client);
      console.log('Loaded the essential data (roles, KYC tiers, membership tiers).');
    }
  } catch (err) {
    console.error('Failed:', (err as Error).message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

main();
