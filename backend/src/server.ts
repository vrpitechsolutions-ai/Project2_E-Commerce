import type { Server } from "node:http";
import { app } from "./app";
import { settings } from "./core/config";
import { logger } from "./core/logging";
import { prisma } from "./db/client";
import { seedDatabase } from "./db/seed";

let server: Server | undefined;
let isShuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  logger.info("Received %s, shutting down gracefully...", signal);

  await new Promise<void>((resolve) => {
    if (!server) {
      resolve();
      return;
    }
    server.close(() => resolve());
  });

  await prisma.$disconnect();
  process.exit(0);
}

async function start(): Promise<void> {
  await prisma.$connect();
  await seedDatabase(prisma);
  logger.info("Starting %s (%s)", settings.APP_NAME, settings.ENVIRONMENT);

  server = app.listen(settings.PORT, "0.0.0.0", () => {
    logger.info("Server listening on http://127.0.0.1:%d", settings.PORT);
  });

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

start().catch(async (err) => {
  logger.error({ err }, "Failed to start server");
  await prisma.$disconnect();
  process.exit(1);
});
