import Link from "next/link";
import { desc, like, or } from "drizzle-orm";
import { deleteProductAction } from "@/actions/admin";
import { ConfirmDeleteForm } from "@/components/admin/confirm-delete-form";
import { getDb } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { formatMoney } from "@/lib/format";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; error?: string; saved?: string; deleted?: string }> }) {
  const params = await searchParams;
  const query = params.q?.trim();
  const list = await getDb().select().from(products).where(query ? or(like(products.name, `%${query}%`), like(products.slug, `%${query}%`)) : undefined).orderBy(desc(products.createdAt));
  return <>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Catalog</p><h1 className="mt-1 text-3xl font-semibold">Products</h1><p className="mt-2 text-sm text-stone-500">Manage inventory and storefront visibility.</p></div><Link href="/admin/products/new" className="rounded-full bg-green-950 px-5 py-3 text-sm font-semibold text-white">Add product</Link></div>
    {(params.error || params.saved || params.deleted) && <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-900">{params.error ? "Could not save product. Check the name and slug are unique." : params.deleted ? "Product deleted." : "Product saved."}</p>}
    <form className="mt-6 flex gap-2"><input name="q" defaultValue={query} placeholder="Search name or slug" className="h-11 max-w-sm flex-1 rounded-xl border border-stone-300 bg-white px-3 text-sm" /><button className="rounded-xl border border-stone-300 bg-white px-4 text-sm font-semibold">Search</button></form>
    <div className="mt-5 overflow-hidden rounded-2xl border border-stone-200 bg-white"><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr><th className="px-5 py-3">Product</th><th className="px-5 py-3">Price</th><th className="px-5 py-3">Stock</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-stone-100">{list.map((product) => <tr key={product.id}><td className="px-5 py-4"><p className="font-semibold">{product.name}</p><p className="mt-1 text-xs text-stone-500">/{product.slug}</p></td><td className="px-5 py-4">{formatMoney(product.priceCents)}</td><td className="px-5 py-4">{product.stock}</td><td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-xs ${product.isActive ? "bg-green-50 text-green-900" : "bg-stone-100 text-stone-600"}`}>{product.isActive ? "Active" : "Inactive"}</span></td><td className="px-5 py-4"><div className="flex justify-end gap-4"><Link className="font-semibold text-green-900" href={`/admin/products/${product.id}/edit`}>Edit</Link><ConfirmDeleteForm action={deleteProductAction} id={product.id} label={product.name} /></div></td></tr>)}</tbody></table></div>{!list.length && <p className="p-8 text-center text-sm text-stone-500">No products yet. Add your first product.</p>}</div>
  </>;
}
