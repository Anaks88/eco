import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ProductDetailActions } from "@/components/store/product-detail-actions";
import { ProductImageGallery } from "@/components/store/product-image-gallery";
import { getDb } from "@/lib/db";
import { products, categories } from "@/lib/db/schema";
import { formatMoney } from "@/lib/format";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let product;
  try {
    [product] = await getDb().select({ product: products, categoryName: categories.name }).from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.slug, slug)).limit(1);
  } catch { notFound(); }
  if (!product?.product.isActive) notFound();
  const item = product.product;
  const imageUrls = [...new Set([item.imageUrl, ...item.galleryUrls].filter((image): image is string => Boolean(image)))];

  return (
    <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
      <div className="mb-7 text-sm text-stone-500"><Link href="/products" className="hover:text-green-900">Products</Link><span className="mx-2">/</span><span className="text-stone-800">{item.name}</span></div>
      <div className="grid gap-8 md:grid-cols-2 md:gap-14">
        <ProductImageGallery images={imageUrls} name={item.name} />
        <div className="py-2 sm:py-6">
          {product.categoryName && <Link href="/categories" className="text-sm font-semibold text-green-800">{product.categoryName}</Link>}
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-950 sm:text-5xl">{item.name}</h1>
          <div className="mt-5 flex items-baseline gap-3"><span className="text-2xl font-semibold">{formatMoney(item.priceCents)}</span>{item.compareAtCents && item.compareAtCents > item.priceCents && <span className="text-lg text-stone-400 line-through">{formatMoney(item.compareAtCents)}</span>}</div>
          <p className="mt-6 whitespace-pre-line leading-7 text-stone-600">{item.description}</p>
          <p className={`mt-5 text-sm font-medium ${item.stock > 0 ? "text-green-800" : "text-red-700"}`}>{item.stock > 0 ? `In stock · ${item.stock} available` : "Currently unavailable"}</p>
          <ProductDetailActions productId={item.id} stock={item.stock} />
          <div className="mt-8 border-t border-stone-200 pt-5 text-sm text-stone-500"><p>Secure checkout</p><p className="mt-1">Cash on delivery available at checkout</p></div>
        </div>
      </div>
    </main>
  );
}
