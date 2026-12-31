import { Router } from "express";
import { vaultController as c } from "../controllers/vault.controller";
import { requireAuth } from "../middlewares/auth.middleware";

const vaultRoutes = Router();

// Public one-time verification endpoint authenticated by the ephemeral share key itself
vaultRoutes.post("/documents/share/verify", c.verifyShareKey);

// All remaining E-Locker & Vault routes require a valid JWT Bearer token
vaultRoutes.use(requireAuth);

// Overview / Summary
vaultRoutes.get("/summary", c.summary);

// Consignments & 4-step tracking timeline
vaultRoutes.get("/consignments", c.listConsignments);
vaultRoutes.post("/consignments", c.createConsignment);
vaultRoutes.get("/consignments/:id", c.getConsignment);
vaultRoutes.patch("/consignments/:id", c.updateConsignment);
vaultRoutes.delete("/consignments/:id", c.deleteConsignment);
vaultRoutes.get("/consignments/:id/events", c.listConsignmentEvents);
vaultRoutes.post("/consignments/:id/events", c.upsertConsignmentEvent);
vaultRoutes.patch("/consignments/:id/events/:stepNo", c.updateConsignmentEvent);

// Saved addresses (for armored pickup scheduling)
vaultRoutes.get("/addresses", c.listAddresses);
vaultRoutes.post("/addresses", c.createAddress);

// Armored Pickups
vaultRoutes.get("/pickups", c.listPickups);
vaultRoutes.post("/pickups", c.createPickup);
vaultRoutes.get("/pickups/:id", c.getPickup);
vaultRoutes.patch("/pickups/:id", c.updatePickup);
vaultRoutes.patch("/pickups/:id/cancel", c.cancelPickup);

// Vault Documents (E-Locker)
vaultRoutes.get("/documents", c.listDocuments);
vaultRoutes.post("/documents", c.createDocument);
vaultRoutes.get("/documents/:id", c.getDocument);
vaultRoutes.patch("/documents/:id", c.updateDocument);
vaultRoutes.delete("/documents/:id", c.deleteDocument);

// Ephemeral Share Keys
vaultRoutes.get("/documents/:id/share-keys", c.listShareKeys);
vaultRoutes.post("/documents/:id/share-keys", c.createShareKey);
vaultRoutes.delete("/documents/:id/share-keys/:keyId", c.revokeShareKey);

export { vaultRoutes };
export default vaultRoutes;
