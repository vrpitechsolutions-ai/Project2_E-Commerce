import { app } from "./app";
import { settings } from "./core/config";
import { logger } from "./core/logging";
import { prisma } from "./db/client";
import { seedDatabase } from "./db/seed";

async function start(): Promise<void> {
  await prisma.$connect();
  await seedDatabase(prisma);
  logger.info("Starting %s (%s)", settings.APP_NAME, settings.ENVIRONMENT);

  app.listen(settings.PORT, "0.0.0.0", () => {
    logger.info("Server listening on http://127.0.0.1:%d", settings.PORT);
  });
}

start().catch(async (err) => {
  logger.error({ err }, "Failed to start server");
  await prisma.$disconnect();
  process.exit(1);
});
