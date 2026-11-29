import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { products } from "@/lib/db/schema";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const ids = new URL(request.url).searchParams.getAll("id").slice(0, 50);
  if (!ids.length) return NextResponse.json({ products: [] });
  try {
    const result = await getDb().select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      priceCents: products.priceCents,
      compareAtCents: products.compareAtCents,
      imageUrl: products.imageUrl,
      stock: products.stock,
      isActive: products.isActive,
    }).from(products).where(and(inArray(products.id, ids), eq(products.isActive, true)));
    return NextResponse.json({ products: result }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Catalog unavailable" }, { status: 503 });
  }
}
