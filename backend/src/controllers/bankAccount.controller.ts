import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { bankAccountRepository as repository } from '../repositories/bankAccount.repository';
import { getBalances } from '../services/bankBalance.service';
import { BankAccountError, bankAccountService as service } from '../services/bankAccount.service';
import { accountIdSchema, createBankAccountSchema } from '../validators/bankAccount.validator';

async function userId(req: Request): Promise<string> {
  if (!req.currentUser) throw new BankAccountError(401, 'Unauthorized');
  return repository.resolveUserId(req.currentUser);
}

// Known errors are answered here; the rest go to your errorMiddleware
const handle = (work: (req: Request, res: Response) => Promise<unknown>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await work(req, res);
    } catch (e) {
      if (e instanceof ZodError)
        return res.status(422).json({ success: false, errors: e.issues });
      if (e instanceof BankAccountError)
        return res.status(e.statusCode).json({ success: false, message: e.message });
      next(e);
    }
  };

export const bankAccountController = {
  balances: handle(async (req, res) => {
    res.status(200).json({ success: true, data: await getBalances(await userId(req)) });
  }),
  list: handle(async (req, res) => {
    res.status(200).json({ success: true, data: await service.list(await userId(req)) });
  }),
  create: handle(async (req, res) => {
    const input = createBankAccountSchema.parse(req.body);
    res.status(201).json({ success: true, data: await service.create(await userId(req), input) });
  }),
  setPrimary: handle(async (req, res) => {
    const id = accountIdSchema.parse(req.params.id);
    res.status(200).json({ success: true, data: await service.setPrimary(id, await userId(req)) });
  }),
  remove: handle(async (req, res) => {
    await service.remove(accountIdSchema.parse(req.params.id), await userId(req));
    res.status(204).end();
  }),
};
