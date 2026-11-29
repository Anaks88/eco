'use server';

import "server-only";

import { randomUUID } from "node:crypto";
import { eq, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guards";
import { getDb } from "@/lib/db";
import { categories, orderItems, orderStatuses, orders, products, sessions, users } from "@/lib/db/schema";
import { toSlug } from "@/lib/format";
import { categorySchema, productSchema } from "@/lib/validations";

export async function saveProductAction(formData: FormData) {
  await requireAdmin();
  const raw: Record<string, unknown> = Object.fromEntries(formData);
  try {
    raw.galleryUrls = JSON.parse(String(raw.galleryUrls ?? "[]"));
  } catch {
    raw.galleryUrls = [];
  }
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) redirect("/admin/products?error=invalid");

  const db = getDb();
  const id = parsed.data.id || randomUUID();
  const name = parsed.data.name;
  const slug = toSlug(name);
  const values = {
    name,
    slug,
    description: parsed.data.description,
    priceCents: Math.round(parsed.data.price * 100),
    compareAtCents: parsed.data.compareAtPrice ? Math.round(Number(parsed.data.compareAtPrice) * 100) : null,
    categoryId: parsed.data.categoryId || null,
    imageUrl: parsed.data.galleryUrls?.[0] ?? (parsed.data.imageUrl || null),
    galleryUrls: parsed.data.galleryUrls ?? [],
    stock: parsed.data.stock,
    isActive: parsed.data.isActive === "on" || parsed.data.isActive === "true",
    updatedAt: new Date(),
  };

  try {
    if (parsed.data.id) await db.update(products).set(values).where(eq(products.id, id));
    else await db.insert(products).values({ id, ...values });
  } catch {
    redirect("/admin/products?error=save");
  }
  redirect("/admin/products?saved=1");
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/products?error=invalid");
  await getDb().delete(products).where(eq(products.id, id));
  redirect("/admin/products?deleted=1");
}

export async function saveCategoryAction(formData: FormData) {
  await requireAdmin();
  const parsed = categorySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin/categories?error=invalid");

  const id = parsed.data.id || randomUUID();
  const values = {
    name: parsed.data.name,
    slug: toSlug(parsed.data.name),
    description: parsed.data.description || null,
    imageUrl: parsed.data.imageUrl || null,
    isActive: parsed.data.isActive === "on" || parsed.data.isActive === "true",
    updatedAt: new Date(),
  };
  try {
    if (parsed.data.id) await getDb().update(categories).set(values).where(eq(categories.id, id));
    else await getDb().insert(categories).values({ id, ...values });
  } catch {
    redirect("/admin/categories?error=save");
  }
  redirect("/admin/categories?saved=1");
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/categories?error=invalid");
  await getDb().delete(categories).where(eq(categories.id, id));
  redirect("/admin/categories?deleted=1");
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !orderStatuses.includes(status as (typeof orderStatuses)[number])) redirect("/admin/orders?error=invalid");
  try {
    await getDb().transaction(async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, id)).limit(1);
      if (!order || (order.status === "cancelled" && status !== "cancelled") || (order.status === "delivered" && status === "cancelled")) {
        throw new Error("This order status transition is not allowed.");
      }
      if (status === "cancelled" && order.status !== "cancelled") {
        const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, id));
        for (const item of items) {
          if (item.productId) {
            await tx.update(products)
              .set({ stock: sql`${products.stock} + ${item.quantity}`, updatedAt: new Date() })
              .where(eq(products.id, item.productId));
          }
        }
      }
      await tx.update(orders).set({ status: status as (typeof orderStatuses)[number], updatedAt: new Date() }).where(eq(orders.id, id));
    });
  } catch {
    redirect("/admin/orders?error=transition");
  }
  redirect("/admin/orders?updated=1");
}

export async function updateUserStatusAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const isActive = formData.get("isActive") === "true";
  if (!id || id === admin.id) redirect("/admin/users?error=invalid");
  const db = getDb();
  await db.update(users).set({ isActive, updatedAt: new Date() }).where(eq(users.id, id));
  if (!isActive) await db.delete(sessions).where(eq(sessions.userId, id));
  redirect("/admin/users?updated=1");
}
