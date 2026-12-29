import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware";

import {
  getWallet,
  addMoney,
  withdrawMoney,
  getTransactions,
  exportTransactions,
  getLimits,
  getAutoReload,
  saveAutoReload,
  getAutoSweep,
  saveAutoSweep,
  updateAutoSweep,
  deleteAutoSweep,
  getFundingSources,
  createFundingSource,
  setPrimaryFundingSource,
  deleteFundingSource,
  getRewards,
  redeemRewards,
} from "../controllers/treasury.controller";

const treasuryRoutes = Router();

treasuryRoutes.use(requireAuth);

treasuryRoutes.get("/wallet", getWallet);
treasuryRoutes.post("/add-money", addMoney);
treasuryRoutes.post("/withdraw", withdrawMoney);

treasuryRoutes.get("/transactions", getTransactions);
treasuryRoutes.get("/transactions/export", exportTransactions);
treasuryRoutes.get("/limits", getLimits);

treasuryRoutes.get("/auto-reload", getAutoReload);
treasuryRoutes.put("/auto-reload", saveAutoReload);

treasuryRoutes.get("/auto-sweep", getAutoSweep);
treasuryRoutes.post("/auto-sweep", saveAutoSweep);
treasuryRoutes.patch("/auto-sweep/:id", updateAutoSweep);
treasuryRoutes.delete("/auto-sweep/:id", deleteAutoSweep);

treasuryRoutes.get("/funding-sources", getFundingSources);
treasuryRoutes.post("/funding-sources", createFundingSource);
treasuryRoutes.patch("/funding-sources/:id/primary", setPrimaryFundingSource);
treasuryRoutes.delete("/funding-sources/:id", deleteFundingSource);

treasuryRoutes.get("/rewards", getRewards);
treasuryRoutes.post("/rewards/redeem", redeemRewards);

export default treasuryRoutes;
