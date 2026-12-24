import { AppError } from "../middlewares/error.middleware";
import { ProductRepository } from "../repositories/product.repository";

export class ProductService {
    constructor(
        private readonly productRepository: ProductRepository
    ) {}

    async getProducts() {
        return this.productRepository.findAll();
    }

    async getProduct(id: number) {
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError("Invalid product ID", 400);
        }

        const product = await this.productRepository.findById(id);

        if (!Array.isArray(product) || product.length === 0) {
            throw new AppError("Product not found", 404);
        }

        return product[0];
    }

    async getProductsByCategory(categoryId: number) {
        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            throw new AppError("Invalid category ID", 400);
        }

        return this.productRepository.findByCategory(categoryId);
    }

    async searchProducts(search: string) {
        if (!search || search.trim().length < 2) {
            throw new AppError("Search must contain at least 2 characters", 400);
        }

        return this.productRepository.searchProducts(search.trim());
    }

    async getCategories() {
        return this.productRepository.findCategories();
    }
}