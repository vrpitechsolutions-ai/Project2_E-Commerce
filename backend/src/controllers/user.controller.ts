import type { Request, Response } from "express";

export function getMe(req: Request, res: Response): void {
  const user = req.currentUser!;
  res.status(200).json({
    id: user.userId,
    full_name: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
  });
}
