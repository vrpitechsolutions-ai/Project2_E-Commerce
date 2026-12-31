
import type { Server } from "node:http";

import { app } from "./app";
import { prisma, seedDatabase } from "./config/database.config";
import { settings } from "./config/env.config";
import { logger } from "./config/logger.config";
import { startAutopay } from "./services/bill.service";

let server: Server | undefined;
let isShuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  logger.info("Received %s, shutting down gracefully...", signal);

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }

    await prisma.$disconnect();
    logger.info("Database connection closed.");
    process.exit(0);
  } catch (error) {
    logger.error({ error }, "Error during graceful shutdown");
    process.exit(1);
  }
}

async function start(): Promise<void> {
  await prisma.$connect();
  startAutopay();
  await seedDatabase(prisma);
  logger.info("Starting %s (%s)", settings.APP_NAME, settings.ENVIRONMENT);
  logger.info("PostgreSQL connected successfully.");

  // Seed demo data only when explicitly enabled.
  if (process.env.RUN_DATABASE_SEED === "true") {
    await seedDatabase(prisma);
    logger.info("Database seed completed.");
  }

  logger.info(
    "Starting %s (%s)",
    settings.APP_NAME,
    settings.ENVIRONMENT
  );

  server = app.listen(settings.PORT, "0.0.0.0", () => {
    logger.info(
      "Server listening on http://127.0.0.1:%d",
      settings.PORT
    );
  });

  process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
  });

  process.on("SIGINT", () => {
    void shutdown("SIGINT");
  });
}

start().catch(async (error) => {
  logger.error({ error }, "Failed to start server");

  try {
    await prisma.$disconnect();
  } finally {
    process.exit(1);
  }
});
