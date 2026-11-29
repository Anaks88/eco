import Link from "next/link";
import { getActiveCategories, getActiveProductCount, getActiveProducts } from "@/lib/db/catalog";
import { ProductCard } from "@/components/store/product-card";
import type { Category, Product } from "@/lib/db/schema";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; sort?: string; page?: string }> }) {
  const params = await searchParams;
  const pageSize = 24;
  const currentPage = Math.max(1, Math.min(10000, Number.parseInt(params.page ?? "1", 10) || 1));
  let categories: Category[] = [];
  let products: Product[] = [];
  let total = 0;
  try {
    [categories, products, total] = await Promise.all([
      getActiveCategories(),
      getActiveProducts({ query: params.q, categoryId: params.category, sort: params.sort === "price-asc" || params.sort === "price-desc" ? params.sort : "newest", limit: pageSize, offset: (currentPage - 1) * pageSize }),
      getActiveProductCount({ query: params.q, categoryId: params.category }),
    ]);
  } catch { /* Turso credentials are configured before live catalog queries are enabled. */ }
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const pageHref = (page: number) => {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.category) query.set("category", params.category);
    if (params.sort) query.set("sort", params.sort);
    query.set("page", String(page));
    return `/products?${query.toString()}`;
  };

  return (
    <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-10 lg:px-8">
      <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">The collection</p><h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-950">All products</h1><p className="mt-2 text-stone-600">Useful everyday pieces, thoughtfully selected.</p></div>
      <form className="mb-8 grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-[1fr_220px_180px_auto]">
        <input name="q" defaultValue={params.q} placeholder="Search products…" className="h-11 rounded-xl border border-stone-200 px-4 text-sm outline-none focus:border-green-800" />
        <select name="category" defaultValue={params.category ?? ""} className="h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm"><option value="">All categories</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
        <select name="sort" defaultValue={params.sort ?? "newest"} className="h-11 rounded-xl border border-stone-200 bg-white px-3 text-sm"><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select>
        <button className="h-11 rounded-xl bg-green-900 px-5 text-sm font-semibold text-white hover:bg-green-800">Search</button>
      </form>
      {products.length ? <><p className="mb-4 text-sm text-stone-500">{total} product{total === 1 ? "" : "s"}</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>{pageCount > 1 && <nav aria-label="Product pages" className="mt-8 flex items-center justify-center gap-3"><Link aria-disabled={currentPage <= 1} className={`rounded-full border px-4 py-2 text-sm ${currentPage <= 1 ? "pointer-events-none border-stone-200 text-stone-300" : "border-stone-300 hover:bg-white"}`} href={pageHref(Math.max(1, currentPage - 1))}>Previous</Link><span className="text-sm text-stone-600">Page {currentPage} of {pageCount}</span><Link aria-disabled={currentPage >= pageCount} className={`rounded-full border px-4 py-2 text-sm ${currentPage >= pageCount ? "pointer-events-none border-stone-200 text-stone-300" : "border-stone-300 hover:bg-white"}`} href={pageHref(Math.min(pageCount, currentPage + 1))}>Next</Link></nav>}</> : <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center"><h2 className="text-lg font-semibold">No products found</h2><p className="mt-2 text-sm text-stone-500">Try changing your search or filters, or add products from the admin area.</p></div>}
    </main>
  );
}
