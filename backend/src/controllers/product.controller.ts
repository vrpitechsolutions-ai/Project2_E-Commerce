import { Request, Response, NextFunction } from "express";
import { AppError } from "../middlewares/error.middleware";
import { ProductFilter } from "../repositories/product.repository";
import { ProductService } from "../services/product.service";
import { convertBigInt } from "../utils/json.utils";

export class ProductController {
  constructor(private readonly productService: ProductService) {}

  getProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filter: ProductFilter = {};

      if (typeof req.query.category === "string" && req.query.category.trim()) {
        filter.categoryCode = req.query.category.trim();
      }

      if (
        req.query.type === "plan" ||
        req.query.type === "bundle" ||
        req.query.type === "addon"
      ) {
        filter.itemType = req.query.type;
      }

      if (
        req.query.suiteCategory === "intelligence" ||
        req.query.suiteCategory === "media"
      ) {
        filter.suiteCategory = req.query.suiteCategory;
      }

      if (typeof req.query.search === "string" && req.query.search.trim().length >= 2) {
        filter.search = req.query.search.trim();
      }

      const products = await this.productService.getProducts(filter);

      res.status(200).json({
        success: true,
        message: "Products fetched successfully",
        data: convertBigInt(products),
      });
    } catch (error) {
      next(error);
    }
  };

  getProductById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const product = await this.productService.getProduct(id);

      res.status(200).json({
        success: true,
        data: convertBigInt(product),
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
        return;
      }
      next(error);
    }
  };

  getCategories = async (req: Request, res: Response, next: NextFunction) => {
    void req;
    try {
      const categories = await this.productService.getCategories();

      res.status(200).json({
        success: true,
        data: convertBigInt(categories),
      });
    } catch (error) {
      next(error);
    }
  };

  getProductsByCategory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const categoryId = Number(req.params.categoryId);
      const products = await this.productService.getProductsByCategory(categoryId);

      res.status(200).json({
        success: true,
        data: convertBigInt(products),
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
        return;
      }
      next(error);
    }
  };

  searchProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const search = String(req.query.search || "");
      const products = await this.productService.searchProducts(search);

      res.status(200).json({
        success: true,
        data: convertBigInt(products),
      });
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({
          success: false,
          message: error.message,
        });
        return;
      }
      next(error);
    }
  };
}
