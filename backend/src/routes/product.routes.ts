
import { Router } from "express";
import { prisma } from "../config/database.config";
import { ProductRepository } from "../repositories/product.repository";
import { ProductService } from "../services/product.service";
import { ProductController } from "../controllers/product.controller";

const router = Router();
console.log("Product routes initialized");

const repository = new ProductRepository(prisma);
const service = new ProductService(repository);
const controller = new ProductController(service);

router.get("/", controller.getProducts);
router.get("/categories", controller.getCategories);
router.get("/category/:categoryId", controller.getProductsByCategory);
router.get("/search", controller.searchProducts);
router.get("/:id", controller.getProductById);

export default router;