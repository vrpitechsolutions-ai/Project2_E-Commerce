import { Router } from "express";
import { authRouter } from "../../modules/auth/auth.router";

const v1Router = Router();

v1Router.use("/auth", authRouter);

v1Router.get("/health", (req, res) => {
  void req;
  res.status(200).json({ status: "ok" });
});

export { v1Router };
