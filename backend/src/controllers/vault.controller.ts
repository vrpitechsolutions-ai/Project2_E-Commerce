import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { bankAccountRepository } from "../repositories/bankAccount.repository";
import { type RequestActor, VaultError, vaultService } from "../services/vault.service";
import * as v from "../validators/vault.validator";

async function resolveActor(req: Request): Promise<RequestActor> {
  if (!req.currentUser) {
    throw new VaultError(401, "Unauthorized");
  }
  const resolved = Number(await bankAccountRepository.resolveUserId(req.currentUser));
  if (!Number.isSafeInteger(resolved) || resolved < 1) {
    throw new VaultError(409, "Unable to resolve vault user profile.");
  }
  return {
    userId: resolved,
    role: req.currentUser.role,
    ipAddress: req.ip ?? null,
  };
}

const handle = (
  work: (req: Request, res: Response, actor: RequestActor) => Promise<void>
) => async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const actor = await resolveActor(req);
    await work(req, res, actor);
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(422).json({ success: false, errors: err.issues });
      return;
    }
    if (err instanceof VaultError) {
      res.status(err.statusCode).json({ success: false, message: err.message });
      return;
    }
    next(err);
  }
};

const handlePublic = (
  work: (req: Request, res: Response) => Promise<void>
) => async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await work(req, res);
  } catch (err) {
    if (err instanceof ZodError) {
      res.status(422).json({ success: false, errors: err.issues });
      return;
    }
    if (err instanceof VaultError) {
      res.status(err.statusCode).json({ success: false, message: err.message });
      return;
    }
    next(err);
  }
};

export const vaultController = {
  // Summary
  summary: handle(async (_req, res, actor) => {
    const data = await vaultService.getSummary(actor.userId);
    res.status(200).json({ success: true, data });
  }),

  // Consignments
  listConsignments: handle(async (req, res, actor) => {
    const query = v.listConsignmentsQuerySchema.parse(req.query);
    const data = await vaultService.listConsignments(actor.userId, query);
    res.status(200).json({ success: true, data });
  }),

  createConsignment: handle(async (req, res, actor) => {
    const body = v.createConsignmentSchema.parse(req.body);
    const data = await vaultService.createConsignment(actor, body);
    res.status(201).json({ success: true, data });
  }),

  getConsignment: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const data = await vaultService.getConsignment(actor, id);
    res.status(200).json({ success: true, data });
  }),

  updateConsignment: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const body = v.updateConsignmentSchema.parse(req.body);
    const data = await vaultService.updateConsignment(actor, id, body);
    res.status(200).json({ success: true, data });
  }),

  deleteConsignment: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    await vaultService.deleteConsignment(actor, id);
    res.status(204).end();
  }),

  // Consignment Events (4-step tracking timeline)
  listConsignmentEvents: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const data = await vaultService.listConsignmentEvents(actor, id);
    res.status(200).json({ success: true, data });
  }),

  upsertConsignmentEvent: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const body = v.upsertConsignmentEventSchema.parse(req.body);
    const data = await vaultService.upsertConsignmentEvent(actor, id, body);
    res.status(201).json({ success: true, data });
  }),

  updateConsignmentEvent: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const stepNo = v.stepNoParamSchema.parse(req.params.stepNo);
    const body = v.updateConsignmentEventSchema.parse(req.body);
    const data = await vaultService.updateConsignmentEvent(actor, id, stepNo, body);
    res.status(200).json({ success: true, data });
  }),

  // Addresses (for pickups)
  listAddresses: handle(async (_req, res, actor) => {
    const data = await vaultService.listAddresses(actor.userId);
    res.status(200).json({ success: true, data });
  }),

  createAddress: handle(async (req, res, actor) => {
    const body = v.createAddressSchema.parse(req.body);
    const data = await vaultService.createAddress(actor, body);
    res.status(201).json({ success: true, data });
  }),

  // Armored Pickups
  listPickups: handle(async (req, res, actor) => {
    const query = v.listPickupsQuerySchema.parse(req.query);
    const data = await vaultService.listPickups(actor.userId, query);
    res.status(200).json({ success: true, data });
  }),

  createPickup: handle(async (req, res, actor) => {
    const body = v.createPickupSchema.parse(req.body);
    const data = await vaultService.createPickup(actor, body);
    res.status(201).json({ success: true, data });
  }),

  getPickup: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const data = await vaultService.getPickup(actor, id);
    res.status(200).json({ success: true, data });
  }),

  updatePickup: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const body = v.updatePickupSchema.parse(req.body);
    const data = await vaultService.updatePickup(actor, id, body);
    res.status(200).json({ success: true, data });
  }),

  cancelPickup: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const data = await vaultService.cancelPickup(actor, id);
    res.status(200).json({ success: true, data });
  }),

  // Vault Documents (E-Locker)
  listDocuments: handle(async (req, res, actor) => {
    const query = v.listDocumentsQuerySchema.parse(req.query);
    const data = await vaultService.listDocuments(actor.userId, query);
    res.status(200).json({ success: true, data });
  }),

  createDocument: handle(async (req, res, actor) => {
    const body = v.createDocumentSchema.parse(req.body);
    const data = await vaultService.createDocument(actor, body);
    res.status(201).json({ success: true, data });
  }),

  getDocument: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const data = await vaultService.getDocument(actor, id);
    res.status(200).json({ success: true, data });
  }),

  updateDocument: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const body = v.updateDocumentSchema.parse(req.body);
    const data = await vaultService.updateDocument(actor, id, body);
    res.status(200).json({ success: true, data });
  }),

  deleteDocument: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    await vaultService.deleteDocument(actor, id);
    res.status(204).end();
  }),

  // Ephemeral Share Keys
  createShareKey: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const body = v.createShareKeySchema.parse(req.body ?? {});
    const data = await vaultService.createShareKey(actor, id, body);
    res.status(201).json({ success: true, data });
  }),

  listShareKeys: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const data = await vaultService.listShareKeys(actor, id);
    res.status(200).json({ success: true, data });
  }),

  revokeShareKey: handle(async (req, res, actor) => {
    const id = v.idParamSchema.parse(req.params.id);
    const keyId = v.idParamSchema.parse(req.params.keyId);
    await vaultService.revokeShareKey(actor, id, keyId);
    res.status(204).end();
  }),

  verifyShareKey: handlePublic(async (req, res) => {
    const body = v.verifyShareKeySchema.parse(req.body);
    const data = await vaultService.verifyShareKey(body.ephemeral_key, req.ip ?? null);
    res.status(200).json({ success: true, data });
  }),
};
