import type { CorsOptions } from "cors";
import { settings } from "./env.config";

export const corsOptions: CorsOptions = {
  origin: settings.CORS_ORIGIN_LIST,
  credentials: true,
};
