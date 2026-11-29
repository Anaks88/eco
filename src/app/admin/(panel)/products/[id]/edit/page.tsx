import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ProductForm } from "@/components/admin/product-form";
import { getDb } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  const [[product], categoryList] = await Promise.all([
    db.select().from(products).where(eq(products.id, id)).limit(1),
    db.select().from(categories).orderBy(categories.name),
  ]);
  if (!product) notFound();
  return <><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Catalog</p><h1 className="mt-1 mb-6 text-3xl font-semibold">Edit product</h1><ProductForm product={product} categories={categoryList} /></>;
}
