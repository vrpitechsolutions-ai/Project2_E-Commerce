
import { Request, Response, NextFunction } from "express";
import { AppError } from "../middlewares/error.middleware";
import { ProductService } from "../services/product.service";

// Convert BigInt values into strings before returning JSON
const convertBigInt = (data: any): any => {
    if (typeof data === "bigint") {
        return data.toString();
    }

    if (Array.isArray(data)) {
        return data.map(convertBigInt);
    }

    if (data !== null && typeof data === "object") {
        return Object.fromEntries(
            Object.entries(data).map(([key, value]) => [
                key,
                convertBigInt(value)
            ])
        );
    }

    return data;
};

export class ProductController {
    constructor(
        private readonly productService: ProductService
    ) {}

    getProducts = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const products = await this.productService.getProducts();

            res.status(200).json({
                success: true,
                message: "Products fetched successfully",
                data: convertBigInt(products)
            });
        } catch (error) {
            next(error);
        }
    };

    getProductById = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const id = Number(req.params.id);

            const product = await this.productService.getProduct(id);

            res.status(200).json({
                success: true,
                data: convertBigInt(product)
            });
        } catch (error) {
            if (error instanceof AppError) {
                res.status(error.statusCode).json({
                    success: false,
                    message: error.message
                });
                return;
            }
            next(error);
        }
    };

    getCategories = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const categories =
                await this.productService.getCategories();

            res.status(200).json({
                success: true,
                data: convertBigInt(categories)
            });
        } catch (error) {
            next(error);
        }
    };

    getProductsByCategory = async (
        req: Request,
        res: Response
    ) => {
        try {
            const categoryId = Number(req.params.categoryId);

            if (!Number.isInteger(categoryId) || categoryId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID"
                });
            }

            const products =
                await this.productService.getProductsByCategory(categoryId);

            return res.status(200).json({
                success: true,
                data: convertBigInt(products)
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Unable to fetch products by category"
            });
        }
    };

    searchProducts = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const search = String(req.query.search || "");

            const products =
                await this.productService.searchProducts(search);

            res.status(200).json({
                success: true,
                data: convertBigInt(products)
            });
        } catch (error) {
            if (error instanceof AppError) {
                res.status(error.statusCode).json({
                    success: false,
                    message: error.message
                });
                return;
            }
            next(error);
        }
    };
}
