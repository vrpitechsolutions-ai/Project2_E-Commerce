import { Prisma, PrismaClient } from "@prisma/client";

export interface ProductFilter {
  categoryCode?: string;
  itemType?: "plan" | "bundle" | "addon";
  suiteCategory?: "intelligence" | "media";
  search?: string;
}

export class ProductRepository {
  constructor(private readonly db: PrismaClient) {}

  // Get all active products (with optional dynamic filters)
  async findAll(filter: ProductFilter = {}) {
    const conditions: Prisma.Sql[] = [Prisma.sql`p.is_active = TRUE`];

    if (filter.categoryCode) {
      conditions.push(Prisma.sql`pc.code = ${filter.categoryCode}`);
    }
    if (filter.itemType) {
      conditions.push(Prisma.sql`p.features_json->>'item_type' = ${filter.itemType}`);
    }
    if (filter.suiteCategory) {
      conditions.push(
        Prisma.sql`p.features_json->>'suite_category' = ${filter.suiteCategory}`
      );
    }
    if (filter.search) {
      const pattern = `%${filter.search}%`;
      conditions.push(Prisma.sql`(
        p.name ILIKE ${pattern}
        OR p.description ILIKE ${pattern}
        OR p.sku ILIKE ${pattern}
        OR p.vendor ILIKE ${pattern}
      )`);
    }

    const whereClause = Prisma.sql`WHERE ${Prisma.join(conditions, " AND ")}`;

    return this.db.$queryRaw`
      SELECT
        p.id,
        p.category_id,
        pc.code AS category_code,
        pc.name AS category_name,
        p.sku,
        p.vendor,
        p.name,
        p.description,
        p.price_paise,
        p.billing_period,
        p.cashback_percent,
        p.badge,
        p.features_json,
        p.is_trending,
        p.is_active,
        p.created_at
      FROM public.products p
      INNER JOIN public.product_categories pc ON pc.id = p.category_id
      ${whereClause}
      ORDER BY p.is_trending DESC, COALESCE((p.features_json->>'sort_order')::int, 999) ASC, p.created_at DESC
    `;
  }

  // Get product by ID
  async findById(id: number) {
    return this.db.$queryRaw`
      SELECT
        p.*,
        pc.code AS category_code,
        pc.name AS category_name
      FROM public.products p
      INNER JOIN public.product_categories pc ON pc.id = p.category_id
      WHERE p.id = ${id}
        AND p.is_active = TRUE
      LIMIT 1
    `;
  }

  // Get products by category
  async findByCategory(categoryId: number) {
    return this.db.$queryRaw`
      SELECT
        p.*,
        pc.code AS category_code,
        pc.name AS category_name
      FROM public.products p
      INNER JOIN public.product_categories pc ON pc.id = p.category_id
      WHERE p.category_id = ${categoryId}
        AND p.is_active = TRUE
      ORDER BY COALESCE((p.features_json->>'sort_order')::int, 999) ASC, p.created_at DESC
    `;
  }

  // Search products
  async searchProducts(search: string) {
    const pattern = `%${search}%`;
    return this.db.$queryRaw`
      SELECT
        p.*,
        pc.code AS category_code,
        pc.name AS category_name
      FROM public.products p
      INNER JOIN public.product_categories pc ON pc.id = p.category_id
      WHERE p.is_active = TRUE
        AND (
          p.name ILIKE ${pattern}
          OR p.description ILIKE ${pattern}
          OR p.sku ILIKE ${pattern}
          OR p.vendor ILIKE ${pattern}
        )
      ORDER BY p.is_trending DESC, p.created_at DESC
    `;
  }

  // Get all categories
  async findCategories() {
    return this.db.$queryRaw`
      SELECT *
      FROM public.product_categories
      ORDER BY sort_order ASC
    `;
  }
}
