import type { Request, Response } from "express";
import { prisma } from "../config/database.config";
import { CardsRepository } from "../repositories/cards.repository";
import { CardsService } from "../services/cards.service";
import { cardIdParamSchema, listCardsQuerySchema } from "../validators/cards.validator";

const cardsService = new CardsService(new CardsRepository(prisma));

function parsePositiveId(raw: string, res: Response, label: string): number | null {
  const parsed = cardIdParamSchema.safeParse(raw);
  if (!parsed.success) {
    res.status(422).json({
      detail: [{ loc: ["path", label], msg: `Invalid ${label}.`, type: "invalid_type" }],
    });
    return null;
  }
  return parsed.data;
}

export async function listCards(req: Request, res: Response): Promise<void> {
  const parsed = listCardsQuerySchema.safeParse(req.query);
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
  const result = await cardsService.listCards(parsed.data);
  res.status(200).json(result);
}

export async function getCardById(req: Request, res: Response): Promise<void> {
  const id = parsePositiveId(req.params.id, res, "id");
  if (id === null) return;
  const card = await cardsService.getCardById(id);
  res.status(200).json(card);
}

export async function listIssuedCards(req: Request, res: Response): Promise<void> {
  const cards = await cardsService.listIssuedCards(req.currentUser!);
  res.status(200).json(cards);
}

export async function preCheck(req: Request, res: Response): Promise<void> {
  const result = await cardsService.preCheck(req.currentUser!, req.body);
  res.status(200).json(result);
}

export async function applyForCard(req: Request, res: Response): Promise<void> {
  const application = await cardsService.applyForCard(req.currentUser!, req.body);
  res.status(201).json(application);
}

export async function listApplications(req: Request, res: Response): Promise<void> {
  const apps = await cardsService.listApplications(req.currentUser!);
  res.status(200).json(apps);
}

export async function getCart(req: Request, res: Response): Promise<void> {
  const cart = await cardsService.getCart(req.currentUser!);
  res.status(200).json(cart);
}

export async function addCartItem(req: Request, res: Response): Promise<void> {
  const item = await cardsService.addCartItem(req.currentUser!, req.body);
  res.status(201).json(item);
}

export async function updateCartItem(req: Request, res: Response): Promise<void> {
  const id = parsePositiveId(req.params.id, res, "id");
  if (id === null) return;
  const item = await cardsService.updateCartItem(req.currentUser!, id, req.body);
  res.status(200).json(item);
}

export async function removeCartItem(req: Request, res: Response): Promise<void> {
  const id = parsePositiveId(req.params.id, res, "id");
  if (id === null) return;
  await cardsService.removeCartItem(req.currentUser!, id);
  res.status(204).send();
}
