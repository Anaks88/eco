'use server';

import "server-only";

import { randomBytes, randomUUID } from "node:crypto";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { getDb } from "@/lib/db";
import { orderItems, orders, products } from "@/lib/db/schema";
import { checkoutSchema } from "@/lib/validations";

export async function placeOrderAction(formData: FormData) {
  const user = await requireUser();
  let rawItems: unknown;
  try {
    rawItems = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    redirect("/cart?error=invalid");
  }
  const parsed = checkoutSchema.safeParse({
    items: rawItems,
    customerName: formData.get("customerName"),
    customerEmail: formData.get("customerEmail"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    city: formData.get("city"),
    region: formData.get("region"),
    postalCode: formData.get("postalCode"),
  });
  if (!parsed.success) redirect("/checkout?error=invalid");

  const quantities = new Map<string, number>();
  for (const item of parsed.data.items) {
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }
  if ([...quantities.values()].some((quantity) => quantity > 99)) redirect("/cart?error=quantity");

  const db = getDb();
  const orderId = randomUUID();
  const orderNumber = `EC-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
  try {
    await db.transaction(async (tx) => {
      const currentProducts = await tx
        .select()
        .from(products)
        .where(and(inArray(products.id, [...quantities.keys()]), eq(products.isActive, true)));
      if (currentProducts.length !== quantities.size) throw new Error("Unavailable product");

      const lineItems = currentProducts.map((product) => {
        const quantity = quantities.get(product.id)!;
        if (product.stock < quantity) throw new Error("Insufficient stock");
        return {
          id: randomUUID(),
          orderId,
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          imageUrl: product.imageUrl,
          unitPriceCents: product.priceCents,
          quantity,
          lineTotalCents: product.priceCents * quantity,
        };
      });
      const subtotalCents = lineItems.reduce((sum, item) => sum + item.lineTotalCents, 0);

      await tx.insert(orders).values({
        id: orderId,
        orderNumber,
        userId: user.id,
        status: "pending",
        paymentMethod: "cash_on_delivery",
        subtotalCents,
        totalCents: subtotalCents,
        customerName: parsed.data.customerName,
        customerEmail: parsed.data.customerEmail,
        phone: parsed.data.phone,
        address: parsed.data.address,
        city: parsed.data.city,
        region: parsed.data.region,
        postalCode: parsed.data.postalCode,
      });

      for (const item of lineItems) {
        const changed = await tx
          .update(products)
          .set({ stock: sql`${products.stock} - ${item.quantity}`, updatedAt: new Date() })
          .where(and(eq(products.id, item.productId!), gte(products.stock, item.quantity), eq(products.isActive, true)))
          .returning({ id: products.id });
        if (changed.length !== 1) throw new Error("Stock changed while placing order");
      }
      await tx.insert(orderItems).values(lineItems);
    });
  } catch {
    redirect("/checkout?error=unavailable");
  }
  redirect(`/orders/${orderId}?placed=1`);
}

export async function cancelOrderAction(formData: FormData) {
  const user = await requireUser();
  const orderId = String(formData.get("orderId") ?? "");
  if (!orderId) redirect("/orders?error=invalid");

  const db = getDb();
  try {
    await db.transaction(async (tx) => {
      const [order] = await tx
        .select()
        .from(orders)
        .where(and(eq(orders.id, orderId), eq(orders.userId, user.id)))
        .limit(1);
      if (!order || order.status !== "pending") throw new Error("Order cannot be cancelled");

      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, order.id));
      for (const item of items) {
        if (item.productId) {
          await tx.update(products)
            .set({ stock: sql`${products.stock} + ${item.quantity}`, updatedAt: new Date() })
            .where(eq(products.id, item.productId));
        }
      }
      await tx.update(orders).set({ status: "cancelled", updatedAt: new Date() }).where(eq(orders.id, order.id));
    });
  } catch {
    redirect("/orders?error=cancel");
  }
  redirect(`/orders/${orderId}?cancelled=1`);
}
