import pino from "pino";
import { settings } from "./config";

export const logger = pino({
  name: "ecommerce",
  level: settings.ENVIRONMENT === "test" ? "silent" : "info",
});
