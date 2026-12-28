import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { getMe } from "../controllers/user.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { asyncHandler } from "../middlewares/error.middleware";
import { createRateLimiter } from "../middlewares/rate-limit.middleware";
import { validateBody } from "../middlewares/validation.middleware";
import {
  forgotPasswordSchema,
  loginSchema,
  otpSendSchema,
  otpVerifySchema,
  refreshTokenSchema,
  registerSchema,
  resetPasswordSchema,
  resetValidateSchema,
  ssoLoginSchema,
} from "../validators/auth.validator";

const authRoutes = Router();
const publicAuthLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  maxRequests: 25,
  message: "Too many authentication requests. Please try again later.",
});

authRoutes.post("/register", publicAuthLimiter, validateBody(registerSchema), asyncHandler(authController.register));
authRoutes.post("/login", validateBody(loginSchema), asyncHandler(authController.login));
authRoutes.post("/sso", publicAuthLimiter, validateBody(ssoLoginSchema), asyncHandler(authController.ssoLogin));
authRoutes.post("/refresh", validateBody(refreshTokenSchema), asyncHandler(authController.refresh));
authRoutes.post("/logout", requireAuth, validateBody(refreshTokenSchema), asyncHandler(authController.logout));
authRoutes.post("/logout-all", requireAuth, asyncHandler(authController.logoutAll));
authRoutes.post("/forgot", publicAuthLimiter, validateBody(forgotPasswordSchema), asyncHandler(authController.forgotPassword));
authRoutes.post("/reset/validate", validateBody(resetValidateSchema), asyncHandler(authController.validateResetToken));
authRoutes.post("/reset", publicAuthLimiter, validateBody(resetPasswordSchema), asyncHandler(authController.resetPassword));
authRoutes.post("/otp/send", publicAuthLimiter, validateBody(otpSendSchema), asyncHandler(authController.sendOtp));
authRoutes.post("/otp/verify", publicAuthLimiter, validateBody(otpVerifySchema), asyncHandler(authController.verifyOtp));
authRoutes.get("/me", requireAuth, getMe);

export { authRoutes };
