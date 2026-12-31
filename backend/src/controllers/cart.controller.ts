import type { Request, Response } from "express";
import { AppError } from "../middlewares/error.middleware";
import { CartService } from "../services/cart.service";

export class CartController {
  constructor(private readonly service: CartService) {}

  getCart = async (req: Request, res: Response) => {
    if (!req.currentUser) {
      throw new AppError("Authentication required.", 401);
    }

    const cart = await this.service.getCart(req.currentUser.userId);
    res.status(200).json({
      success: true,
      data: cart,
    });
  };

  addItem = async (req: Request, res: Response) => {
    if (!req.currentUser) {
      throw new AppError("Authentication required.", 401);
    }

    const cart = await this.service.addItem(req.currentUser.userId, req.body);
    res.status(201).json({
      success: true,
      message: "Item added to cart.",
      data: cart,
    });
  };

  updateItem = async (req: Request, res: Response) => {
    if (!req.currentUser) {
      throw new AppError("Authentication required.", 401);
    }

    const cart = await this.service.updateItemQuantity(
      req.currentUser.userId,
      Number(req.params.id),
      Number(req.body.quantity)
    );
    res.status(200).json({
      success: true,
      message: "Cart item updated.",
      data: cart,
    });
  };

  removeItem = async (req: Request, res: Response) => {
    if (!req.currentUser) {
      throw new AppError("Authentication required.", 401);
    }

    const cart = await this.service.removeItem(
      req.currentUser.userId,
      Number(req.params.id)
    );
    res.status(200).json({
      success: true,
      message: "Cart item removed.",
      data: cart,
    });
  };

  clearCart = async (req: Request, res: Response) => {
    if (!req.currentUser) {
      throw new AppError("Authentication required.", 401);
    }

    const cart = await this.service.clearCart(req.currentUser.userId);
    res.status(200).json({
      success: true,
      message: "Cart cleared.",
      data: cart,
    });
  };

  calculateQuote = async (req: Request, res: Response) => {
    if (!req.currentUser) {
      throw new AppError("Authentication required.", 401);
    }

    const quote = await this.service.calculateQuote(req.body, req.currentUser.id);
    res.status(200).json({
      success: true,
      data: quote,
    });
  };
}
