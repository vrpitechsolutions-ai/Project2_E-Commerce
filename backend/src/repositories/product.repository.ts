import { PrismaClient } from "@prisma/client";

export class ProductRepository {
    constructor(private readonly db: PrismaClient) {}

    // Get all active products
    async findAll() {
        return this.db.$queryRaw`
            SELECT
                id,
                category_id,
                sku,
                vendor,
                name,
                description,
                price_paise,
                billing_period,
                cashback_percent,
                badge,
                features_json,
                is_trending,
                is_active,
                created_at
            FROM public.products
            WHERE is_active = TRUE
            ORDER BY is_trending DESC, created_at DESC
        `;
    }

    // Get product by ID
    async findById(id: number) {
        const products = await this.db.$queryRaw`
            SELECT *
            FROM public.products
            WHERE id = ${id}
            AND is_active = TRUE
            LIMIT 1
        `;

        return products;
    }

    // Get products by category
    async findByCategory(categoryId: number) {
        return this.db.$queryRaw`
            SELECT *
            FROM products
            WHERE category_id = ${categoryId}
            AND is_active = TRUE
            ORDER BY created_at DESC
        `;
    }

    // Search products
    async searchProducts(search: string) {
        return this.db.$queryRaw`
            SELECT *
            FROM products
            WHERE is_active = TRUE
            AND (
                name ILIKE ${`%${search}%`}
                OR description ILIKE ${`%${search}%`}
                OR sku ILIKE ${`%${search}%`}
            )
        `;
    }

    // Get all categories
    async findCategories() {
        return this.db.$queryRaw`
            SELECT *
            FROM product_categories
            ORDER BY sort_order ASC
        `;
    }
}