import pino from "pino";
import { settings } from "./config";

export const logger = pino({
  name: "ecommerce",
  level: settings.LOG_LEVEL ?? (settings.ENVIRONMENT === "test" ? "error" : "info"),
});
