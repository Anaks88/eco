import Link from "next/link";
import { saveProductAction } from "@/actions/admin";
import { GalleryUpload } from "@/components/admin/gallery-upload";
import type { Category, Product } from "@/lib/db/schema";

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  return <form action={saveProductAction} className="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 sm:p-7">
    <input type="hidden" name="id" value={product?.id ?? ""} />
    <div className="grid gap-5 md:grid-cols-2">
      <label className="block text-sm font-medium md:col-span-2">Product name<input name="name" required minLength={2} maxLength={160} defaultValue={product?.name} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 px-3" /></label>
      <label className="block text-sm font-medium md:col-span-2">Description<textarea name="description" required minLength={5} maxLength={10000} rows={5} defaultValue={product?.description} className="mt-1.5 w-full rounded-xl border border-stone-300 p-3" /></label>
      <label className="block text-sm font-medium">Price<input name="price" type="number" min="0.01" step="0.01" required defaultValue={product ? (product.priceCents / 100).toFixed(2) : ""} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 px-3" /></label>
      <label className="block text-sm font-medium">Regular / compare-at price<input name="compareAtPrice" type="number" min="0.01" step="0.01" defaultValue={product?.compareAtCents ? (product.compareAtCents / 100).toFixed(2) : ""} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 px-3" /></label>
      <label className="block text-sm font-medium">Category<select name="categoryId" defaultValue={product?.categoryId ?? ""} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 bg-white px-3"><option value="">Uncategorized</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      <label className="block text-sm font-medium">Stock quantity<input name="stock" type="number" min="0" max="1000000" required defaultValue={product?.stock ?? 0} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 px-3" /></label>
      <label className="block text-sm font-medium md:col-span-2">Product image gallery<div className="mt-2"><GalleryUpload initialUrls={product?.galleryUrls?.length ? product.galleryUrls : product?.imageUrl ? [product.imageUrl] : []} /></div></label>
      <label className="flex items-center gap-2 text-sm font-medium md:col-span-2"><input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="size-4 accent-green-900" /> Active and visible in the storefront</label>
    </div>
    <div className="flex gap-3"><button className="rounded-full bg-green-950 px-6 py-3 text-sm font-semibold text-white hover:bg-green-900">Save product</button><Link href="/admin/products" className="rounded-full border border-stone-300 px-6 py-3 text-sm font-semibold">Cancel</Link></div>
  </form>;
}
