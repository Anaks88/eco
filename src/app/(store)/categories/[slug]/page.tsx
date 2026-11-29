import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ProductCard } from "@/components/store/product-card";
import { getDb } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";

export default async function CategoryDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let category;
  let categoryProducts = [];
  try {
    [category] = await getDb().select().from(categories).where(eq(categories.slug, slug)).limit(1);
    if (!category?.isActive) notFound();
    categoryProducts = await getDb().select().from(products).where(eq(products.categoryId, category.id)).orderBy(products.name);
    categoryProducts = categoryProducts.filter((product) => product.isActive);
  } catch { notFound(); }
  return <main className="mx-auto min-h-[60vh] max-w-7xl px-5 py-10 lg:px-8"><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Category</p><h1 className="mt-2 text-4xl font-semibold tracking-tight">{category.name}</h1>{category.description && <p className="mt-3 max-w-2xl text-stone-600">{category.description}</p>}{categoryProducts.length ? <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{categoryProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <p className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-stone-500">No products in this category yet.</p>}</main>;
}
