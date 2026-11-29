import "server-only";

import { and, count, desc, eq, like, or } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";

export async function getActiveCategories() {
  return getDb().select().from(categories).where(eq(categories.isActive, true)).orderBy(categories.name);
}

export async function getActiveProducts(options: {
  query?: string;
  categoryId?: string;
  sort?: "newest" | "price-asc" | "price-desc";
  limit?: number;
  offset?: number;
} = {}) {
  const filters = [eq(products.isActive, true)];
  if (options.categoryId) filters.push(eq(products.categoryId, options.categoryId));
  if (options.query) {
    const term = `%${options.query.trim().replace(/[\\%_]/g, "\\$&")}%`;
    filters.push(or(like(products.name, term), like(products.description, term))!);
  }

  const db = getDb();
  const query = db.select().from(products).where(and(...filters));
  if (options.sort === "price-asc") return query.orderBy(products.priceCents).limit(options.limit ?? 24).offset(options.offset ?? 0);
  if (options.sort === "price-desc") return query.orderBy(desc(products.priceCents)).limit(options.limit ?? 24).offset(options.offset ?? 0);
  return query.orderBy(desc(products.createdAt)).limit(options.limit ?? 24).offset(options.offset ?? 0);
}

export async function getActiveProductCount(options: { query?: string; categoryId?: string } = {}) {
  const filters = [eq(products.isActive, true)];
  if (options.categoryId) filters.push(eq(products.categoryId, options.categoryId));
  if (options.query) {
    const term = `%${options.query.trim().replace(/[\\%_]/g, "\\$&")}%`;
    filters.push(or(like(products.name, term), like(products.description, term))!);
  }
  const [result] = await getDb().select({ total: count() }).from(products).where(and(...filters));
  return result.total;
}
