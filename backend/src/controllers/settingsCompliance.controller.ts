import type { Request, Response } from "express";
import { prisma } from "../config/database.config";
import { SettingsComplianceRepository } from "../repositories/settingsCompliance.repository";
import { SettingsComplianceService } from "../services/settingsCompliance.service";
import { idParamSchema, listAlertsQuerySchema } from "../validators/settingsCompliance.validator";

const service = new SettingsComplianceService(new SettingsComplianceRepository(prisma));

function parsePositiveId(raw: string, res: Response, label: string): number | null {
  const parsed = idParamSchema.safeParse(raw);
  if (!parsed.success) {
    res.status(422).json({
      detail: [{ loc: ["path", label], msg: `Invalid ${label}.`, type: "invalid_type" }],
    });
    return null;
  }
  return parsed.data;
}

export async function getSettings(req: Request, res: Response): Promise<void> {
  const data = await service.getSettings(req.currentUser!);
  res.status(200).json(data);
}

export async function rotateApiKey(req: Request, res: Response): Promise<void> {
  const data = await service.rotateApiKey(req.currentUser!, req.ip);
  res.status(200).json(data);
}

export async function listMandates(req: Request, res: Response): Promise<void> {
  const data = await service.listMandates(req.currentUser!);
  res.status(200).json(data);
}

export async function createMandate(req: Request, res: Response): Promise<void> {
  const data = await service.createMandate(req.currentUser!, req.body, req.ip);
  res.status(201).json(data);
}

export async function updateMandate(req: Request, res: Response): Promise<void> {
  const id = parsePositiveId(req.params.id, res, "id");
  if (id === null) return;
  const data = await service.updateMandate(req.currentUser!, id, req.body, req.ip);
  res.status(200).json(data);
}

export async function listAlerts(req: Request, res: Response): Promise<void> {
  const parsed = listAlertsQuerySchema.safeParse(req.query);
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
  const data = await service.listAlerts(req.currentUser!, parsed.data);
  res.status(200).json(data);
}

export async function markAlertsRead(req: Request, res: Response): Promise<void> {
  const data = await service.markAlertsRead(req.currentUser!, req.body);
  res.status(200).json(data);
}

export async function deleteAlerts(req: Request, res: Response): Promise<void> {
  await service.deleteAlerts(req.currentUser!, req.body);
  res.status(204).send();
}

export async function getPreferences(req: Request, res: Response): Promise<void> {
  const data = await service.getPreferences(req.currentUser!);
  res.status(200).json(data);
}

export async function updatePreferences(req: Request, res: Response): Promise<void> {
  const data = await service.updatePreferences(req.currentUser!, req.body);
  res.status(200).json(data);
}

export async function toggleChannel(req: Request, res: Response): Promise<void> {
  const id = parsePositiveId(req.params.id, res, "id");
  if (id === null) return;
  const data = await service.toggleChannel(req.currentUser!, id, req.body);
  res.status(200).json(data);
}

export async function getHistory(req: Request, res: Response): Promise<void> {
  const data = await service.getHistory(req.currentUser!);
  res.status(200).json(data);
}
