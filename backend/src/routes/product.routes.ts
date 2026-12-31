import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { prisma as defaultPrisma } from "../config/database.config";
import { ProductRepository } from "../repositories/product.repository";
import { ProductService } from "../services/product.service";
import { ProductController } from "../controllers/product.controller";

export function createProductRouter(prisma: PrismaClient): Router {
  const router = Router();

  const productRepository = new ProductRepository(prisma);
  const productService = new ProductService(productRepository);
  const productController = new ProductController(productService);

  // GET all products (supports ?category=ott&type=plan|bundle|addon&suiteCategory=intelligence|media&search=...)
  router.get("/", productController.getProducts);

  // GET all categories
  router.get("/categories", productController.getCategories);

  // GET products by category
  router.get("/category/:categoryId", productController.getProductsByCategory);

  // Search products
  router.get("/search", productController.searchProducts);

  // GET product by ID - keep this after specific routes
  router.get("/:id", productController.getProductById);

  return router;
}

const router = createProductRouter(defaultPrisma);

export default router;
