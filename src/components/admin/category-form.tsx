import Link from "next/link";
import { saveCategoryAction } from "@/actions/admin";
import { ImageUpload } from "@/components/admin/image-upload";
import type { Category } from "@/lib/db/schema";

export function CategoryForm({ category }: { category?: Category }) {
  return <form action={saveCategoryAction} className="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 sm:p-7">
    <input type="hidden" name="id" value={category?.id ?? ""} />
    <label className="block text-sm font-medium">Category name<input name="name" required minLength={2} maxLength={100} defaultValue={category?.name} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 px-3" /></label>
    <label className="block text-sm font-medium">Description<textarea name="description" maxLength={2000} rows={4} defaultValue={category?.description ?? ""} className="mt-1.5 w-full rounded-xl border border-stone-300 p-3" /></label>
    <label className="block text-sm font-medium">Category image<div className="mt-2"><ImageUpload initialValue={category?.imageUrl ?? ""} /></div></label>
    <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="isActive" defaultChecked={category?.isActive ?? true} className="size-4 accent-green-900" /> Active and visible in the storefront</label>
    <div className="flex gap-3"><button className="rounded-full bg-green-950 px-6 py-3 text-sm font-semibold text-white hover:bg-green-900">Save category</button><Link href="/admin/categories" className="rounded-full border border-stone-300 px-6 py-3 text-sm font-semibold">Cancel</Link></div>
  </form>;
}
