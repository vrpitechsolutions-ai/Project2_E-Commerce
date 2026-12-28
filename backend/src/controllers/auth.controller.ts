import type { Request, Response } from "express";
import { prisma } from "../config/database.config";
import { AuthRepository } from "../repositories/auth.repository";
import { AuthService } from "../services/auth.service";

const authService = new AuthService(new AuthRepository(prisma));

function requestMeta(req: Request) {
  return {
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
  };
}

export async function register(req: Request, res: Response): Promise<void> {
  const tokens = await authService.register(req.body, requestMeta(req));
  res.status(201).json(tokens);
}

export async function login(req: Request, res: Response): Promise<void> {
  const tokens = await authService.login(req.body, requestMeta(req));
  res.status(200).json(tokens);
}

export async function ssoLogin(req: Request, res: Response): Promise<void> {
  const tokens = await authService.ssoLogin(req.body, requestMeta(req));
  res.status(200).json(tokens);
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const tokens = await authService.refresh(req.body, requestMeta(req));
  res.status(200).json(tokens);
}

export async function logout(req: Request, res: Response): Promise<void> {
  await authService.logout(req.body.refresh_token);
  res.status(200).json({ message: "Signed out." });
}

export async function logoutAll(req: Request, res: Response): Promise<void> {
  const count = await authService.logoutAll(req.currentUser!.userId);
  res.status(200).json({ message: `Signed out of ${count} session(s).` });
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const result = await authService.requestPasswordReset(req.body);
  res.status(200).json(result);
}

export async function validateResetToken(req: Request, res: Response): Promise<void> {
  const result = await authService.validateResetToken(req.body);
  res.status(200).json(result);
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const result = await authService.resetPassword(req.body, requestMeta(req));
  res.status(200).json(result);
}

export async function sendOtp(req: Request, res: Response): Promise<void> {
  const result = await authService.sendOtp(req.body);
  res.status(200).json(result);
}

export async function verifyOtp(req: Request, res: Response): Promise<void> {
  const result = await authService.verifyOtp(req.body, requestMeta(req));
  res.status(200).json(result);
}
