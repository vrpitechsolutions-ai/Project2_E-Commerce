import type { Request, Response } from "express";
import { prisma } from "../config/database.config";
import { SupportRepository } from "../repositories/support.repository";
import { SupportService } from "../services/support.service";
import { listTicketsQuerySchema } from "../validators/support.validator";

const supportService = new SupportService(new SupportRepository(prisma));

export async function listTickets(req: Request, res: Response): Promise<void> {
  const parsed = listTicketsQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(422).json({
      detail: parsed.error.issues.map((issue) => ({
        loc: ["query", ...issue.path],
        msg: issue.message,
        type: issue.code,
      })),
    });
    return;
  }
  const tickets = await supportService.listTickets(req.currentUser!, parsed.data);
  res.status(200).json(tickets);
}

export async function createTicket(req: Request, res: Response): Promise<void> {
  const ticket = await supportService.createTicket(req.currentUser!, req.body, req.ip);
  res.status(201).json(ticket);
}

export async function escalateTicket(req: Request, res: Response): Promise<void> {
  await supportService.escalateTicket(req.params.id, req.currentUser!, req.ip);
  res.status(204).send();
}

export async function listMessages(req: Request, res: Response): Promise<void> {
  const messages = await supportService.listMessages(req.params.id, req.currentUser!);
  res.status(200).json(messages);
}

export async function sendMessage(req: Request, res: Response): Promise<void> {
  const message = await supportService.sendMessage(req.params.id, req.currentUser!, req.body, req.ip);
  res.status(201).json(message);
}

export async function listAuditLog(req: Request, res: Response): Promise<void> {
  const entries = await supportService.listAuditLog(req.currentUser!);
  res.status(200).json(entries);
}
