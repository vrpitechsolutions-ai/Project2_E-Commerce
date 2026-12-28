import cors from "cors";
import express from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { corsOptions } from "./config/cors.config";
import { settings } from "./config/env.config";
import { openApiSpec } from "./config/swagger.config";
import { errorHandler } from "./middlewares/error.middleware";
import { v1Router } from "./routes/index";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);

  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors(corsOptions));
  app.use(express.json({ limit: "1mb" }));

  if (settings.ENVIRONMENT !== "production") {
    app.get("/openapi.json", (req, res) => {
      void req;
      res.json(openApiSpec);
    });
    app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));
  }

  app.use("/api/v1", v1Router);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
