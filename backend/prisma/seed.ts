import "dotenv/config";
import { prisma } from "../src/db/client";
import { seedDatabase } from "../src/db/seed";

seedDatabase(prisma)
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
