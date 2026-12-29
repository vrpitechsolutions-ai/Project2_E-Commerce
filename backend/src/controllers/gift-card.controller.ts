import type { Request, Response, NextFunction } from "express";
import service from "../services/gift-card.service";
import { serializeBigInt } from "../utils/gift-card.utils";
 
class GiftCardController {
  async getBrands(req: Request, res: Response, next: NextFunction) {
    try {
      res.json({ success: true, data: serializeBigInt(await service.getBrands()) });
    } catch (error) { next(error); }
  }
 
  async getCategories(req: Request, res: Response, next: NextFunction) {
    try {
      res.json({ success: true, data: serializeBigInt(await service.getCategories()) });
    } catch (error) { next(error); }
  }
 
  async getProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await service.getProducts({
        search: req.query.search as string,
        brandId: req.query.brandId ? Number(req.query.brandId) : undefined,
        categoryId: req.query.categoryId ? Number(req.query.categoryId) : undefined,
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 12,
      });
      res.json({ success: true, data: serializeBigInt(data) });
    } catch (error) { next(error); }
  }
 
  async getProductById(req: Request, res: Response, next: NextFunction) {
    try {
      res.json({
        success: true,
        data: serializeBigInt(await service.getProduct(Number(req.params.id))),
      });
    } catch (error) { next(error); }
  }
 
  async getDenominations(req: Request, res: Response, next: NextFunction) {
    try {
      res.json({
        success: true,
        data: serializeBigInt(await service.getDenominations(Number(req.params.productId))),
      });
    } catch (error) { next(error); }
  }
 
  async createPurchase(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await service.createPurchase(
        req.currentUser!.userId,
        req.body,
      );
      res.status(201).json({
        success: true,
        message: "Purchase request created. Payment is pending.",
        data: serializeBigInt(data),
      });
    } catch (error) { next(error); }
  }
 
  async getMyPurchases(req: Request, res: Response, next: NextFunction) {
    try {
      res.json({
        success: true,
        data: serializeBigInt(await service.getUserPurchases(req.currentUser!.userId)),
      });
    } catch (error) { next(error); }
  }
 
  async getMyVouchers(req: Request, res: Response, next: NextFunction) {
    try {
      res.json({
        success: true,
        data: serializeBigInt(await service.getUserVouchers(req.currentUser!.userId)),
      });
    } catch (error) { next(error); }
  }
 
  async redeemVoucher(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await service.redeemVoucher(
        req.currentUser!.userId,
        req.body.voucherCode,
        req.body.amount,
        req.body.reference,
      );
      res.json({ success: true, data: serializeBigInt(data) });
    } catch (error) { next(error); }
  }
 
  async getPortfolioSummary(req: Request, res: Response, next: NextFunction) {
    try {
      res.json({
        success: true,
        data: serializeBigInt(await service.getPortfolioSummary(req.currentUser!.userId)),
      });
    } catch (error) { next(error); }
  }
}
 
export default new GiftCardController();
