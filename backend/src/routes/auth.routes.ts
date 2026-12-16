import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { getMe } from "../controllers/user.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { asyncHandler } from "../middlewares/error.middleware";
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

authRoutes.post("/register", validateBody(registerSchema), asyncHandler(authController.register));
authRoutes.post("/login", validateBody(loginSchema), asyncHandler(authController.login));
authRoutes.post("/sso", validateBody(ssoLoginSchema), asyncHandler(authController.ssoLogin));
authRoutes.post("/refresh", validateBody(refreshTokenSchema), asyncHandler(authController.refresh));
authRoutes.post("/logout", requireAuth, validateBody(refreshTokenSchema), asyncHandler(authController.logout));
authRoutes.post("/logout-all", requireAuth, asyncHandler(authController.logoutAll));
authRoutes.post("/forgot", validateBody(forgotPasswordSchema), asyncHandler(authController.forgotPassword));
authRoutes.post("/reset/validate", validateBody(resetValidateSchema), asyncHandler(authController.validateResetToken));
authRoutes.post("/reset", validateBody(resetPasswordSchema), asyncHandler(authController.resetPassword));
authRoutes.post("/otp/send", validateBody(otpSendSchema), asyncHandler(authController.sendOtp));
authRoutes.post("/otp/verify", validateBody(otpVerifySchema), asyncHandler(authController.verifyOtp));
authRoutes.get("/me", requireAuth, getMe);

export { authRoutes };
