import type { Request, Response } from "express";
import { ZodError } from "zod";
import { prisma } from "../config/database.config";
import { AppError, UnauthorizedError } from "../middlewares/error.middleware";
import { TreasuryService } from "../services/treasury.service";
import {
  amountSchema,
  autoReloadSchema,
  autoSweepSchema,
  createFundingSourceSchema,
  idParamSchema,
  statementExportQuerySchema,
  transactionsQuerySchema,
  updateAutoSweepSchema,
} from "../validators/treasury.validator";

const treasuryService = new TreasuryService(prisma);

function getUserId(req: Request): number {
  if (!req.currentUser) {
    throw new UnauthorizedError("User authentication required");
  }

  return req.currentUser.id;
}

function handleError(res: Response, error: unknown) {
  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: error.issues.map((issue) => issue.message).join(", "),
      errors: error.issues,
    });
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  const message =
    error instanceof Error ? error.message : "Something went wrong";

  res.status(400).json({
    success: false,
    message,
  });
}

export async function getWallet(req: Request, res: Response) {
  try {
    const wallet = await treasuryService.getWallet(getUserId(req));

    res.status(200).json({
      success: true,
      data: wallet,
    });
  } catch (error) {
    handleError(res, error);
  }
}

export async function addMoney(req: Request, res: Response) {
  try {
    const body = amountSchema.parse(req.body);

    const result = await treasuryService.addMoney(getUserId(req), body.amount, {
      description: body.description,
      fundingSourceId: body.fundingSourceId,
      reference: body.reference,
      idempotencyKey: body.idempotencyKey,
    });

    res.status(result.idempotentReplay ? 200 : 201).json({
      success: true,
      message: result.idempotentReplay
        ? "Simulated deposit already processed"
        : "Simulated deposit completed",
      mode: "TEST_SIMULATION",
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

export async function withdrawMoney(req: Request, res: Response) {
  try {
    const body = amountSchema.parse(req.body);

    const result = await treasuryService.withdrawMoney(
      getUserId(req),
      body.amount,
      {
        description: body.description,
        fundingSourceId: body.fundingSourceId,
        reference: body.reference,
        idempotencyKey: body.idempotencyKey,
      },
    );

    res.status(200).json({
      success: true,
      message: result.idempotentReplay
        ? "Simulated withdrawal already processed"
        : "Simulated withdrawal completed",
      mode: "TEST_SIMULATION",
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

export async function getTransactions(req: Request, res: Response) {
  try {
    const query = transactionsQuerySchema.parse(req.query);
    const data = await treasuryService.getTransactions(getUserId(req), query);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    handleError(res, error);
  }
}

export async function exportTransactions(req: Request, res: Response) {
  try {
    const query = statementExportQuerySchema.parse(req.query);
    const csv = await treasuryService.exportTransactionsCsv(getUserId(req), {
      type: query.type,
      from: query.from ? new Date(query.from) : undefined,
      to: query.to ? new Date(query.to) : undefined,
    });

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="treasury-statement.csv"',
    );
    res.status(200).send(csv);
  } catch (error) {
    handleError(res, error);
  }
}

export async function getLimits(req: Request, res: Response) {
  try {
    const data = await treasuryService.getLimits(getUserId(req));

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    handleError(res, error);
  }
}

export async function getAutoReload(req: Request, res: Response) {
  try {
    const data = await treasuryService.getAutoReload(getUserId(req));

    res.status(200).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
}

export async function saveAutoReload(req: Request, res: Response) {
  try {
    const body = autoReloadSchema.parse(req.body);

    const data = await treasuryService.saveAutoReload(getUserId(req), body);

    res.status(200).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
}

export async function getAutoSweep(req: Request, res: Response) {
  try {
    const data = await treasuryService.getAutoSweep(getUserId(req));

    res.status(200).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
}

export async function saveAutoSweep(req: Request, res: Response) {
  try {
    const body = autoSweepSchema.parse(req.body);

    const data = await treasuryService.saveAutoSweep(getUserId(req), body);

    res.status(201).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
}

export async function updateAutoSweep(req: Request, res: Response) {
  try {
    const params = idParamSchema.parse(req.params);
    const body = updateAutoSweepSchema.parse(req.body);

    const data = await treasuryService.updateAutoSweep(
      getUserId(req),
      params.id,
      body,
    );

    res.status(200).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
}

export async function deleteAutoSweep(req: Request, res: Response) {
  try {
    const params = idParamSchema.parse(req.params);
    const data = await treasuryService.deleteAutoSweep(
      getUserId(req),
      params.id,
    );

    res.status(200).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
}

export async function getFundingSources(req: Request, res: Response) {
  try {
    const data = await treasuryService.getFundingSources(getUserId(req));

    res.status(200).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
}

export async function createFundingSource(req: Request, res: Response) {
  try {
    const body = createFundingSourceSchema.parse(req.body);
    const data = await treasuryService.createFundingSource(
      getUserId(req),
      body,
    );

    res.status(201).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
}

export async function setPrimaryFundingSource(req: Request, res: Response) {
  try {
    const params = idParamSchema.parse(req.params);
    const data = await treasuryService.setPrimaryFundingSource(
      getUserId(req),
      params.id,
    );

    res.status(200).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
}

export async function deleteFundingSource(req: Request, res: Response) {
  try {
    const params = idParamSchema.parse(req.params);
    const data = await treasuryService.deleteFundingSource(
      getUserId(req),
      params.id,
    );

    res.status(200).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
}

export async function getRewards(req: Request, res: Response) {
  try {
    const data = await treasuryService.getRewards(getUserId(req));

    res.status(200).json({ success: true, data });
  } catch (error) {
    handleError(res, error);
  }
}

export async function redeemRewards(req: Request, res: Response) {
  try {
    const data = await treasuryService.redeemRewards(getUserId(req));

    res.status(200).json({
      success: true,
      message: "Cashback rewards redeemed to wallet",
      mode: "TEST_SIMULATION",
      data,
    });
  } catch (error) {
    handleError(res, error);
  }
}
