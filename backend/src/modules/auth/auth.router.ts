import { Router, type Response } from "express";
import { asyncHandler } from "../../core/exceptions";
import { validateBody } from "../../core/validate";
import { prisma } from "../../db/client";
import { type AuthenticatedRequest, requireAuth } from "./auth.middleware";
import { AuthRepository } from "./auth.repository";
import { loginSchema, refreshTokenSchema, registerSchema, ssoLoginSchema } from "./auth.schemas";
import { AuthService } from "./auth.service";

const authRouter = Router();
const authService = new AuthService(new AuthRepository(prisma));

authRouter.post(
  "/register",
  validateBody(registerSchema),
  asyncHandler(async (req, res: Response) => {
    const tokens = await authService.register(req.body);
    res.status(201).json(tokens);
  })
);

authRouter.post(
  "/login",
  validateBody(loginSchema),
  asyncHandler(async (req, res: Response) => {
    const tokens = await authService.login(req.body);
    res.status(200).json(tokens);
  })
);

authRouter.post(
  "/sso",
  validateBody(ssoLoginSchema),
  asyncHandler(async (req, res: Response) => {
    const tokens = await authService.ssoLogin(req.body);
    res.status(200).json(tokens);
  })
);

authRouter.post(
  "/refresh",
  validateBody(refreshTokenSchema),
  asyncHandler(async (req, res: Response) => {
    const tokens = await authService.refresh(req.body);
    res.status(200).json(tokens);
  })
);

authRouter.get("/me", requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const user = req.currentUser!;
  res.status(200).json({
    id: user.id,
    full_name: user.fullName,
    email: user.email,
    role: user.role,
  });
});

export { authRouter };
