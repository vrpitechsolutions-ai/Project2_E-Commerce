import "dotenv/config";
import { prisma, seedDatabase } from "../src/config/database.config";
import { seedGiftCards } from "./seed-gift-cards";

seedDatabase(prisma)
  .then(async () => {
    await seedGiftCards(prisma as any);
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
