import Link from "next/link";
import { desc } from "drizzle-orm";
import { deleteCategoryAction } from "@/actions/admin";
import { ConfirmDeleteForm } from "@/components/admin/confirm-delete-form";
import { getDb } from "@/lib/db";
import { categories } from "@/lib/db/schema";

export default async function AdminCategoriesPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; deleted?: string }> }) {
  const params = await searchParams;
  const list = await getDb().select().from(categories).orderBy(desc(categories.createdAt));
  return <>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Catalog</p><h1 className="mt-1 text-3xl font-semibold">Categories</h1><p className="mt-2 text-sm text-stone-500">Organize products for your customers.</p></div><Link href="/admin/categories/new" className="rounded-full bg-green-950 px-5 py-3 text-sm font-semibold text-white">Add category</Link></div>
    {(params.error || params.saved || params.deleted) && <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-900">{params.error ? "Could not save category. Category names must produce unique slugs." : params.deleted ? "Category deleted. Its products are now uncategorized." : "Category saved."}</p>}
    <div className="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white"><div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr><th className="px-5 py-3">Category</th><th className="px-5 py-3">Slug</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-stone-100">{list.map((category) => <tr key={category.id}><td className="px-5 py-4 font-semibold">{category.name}</td><td className="px-5 py-4 text-stone-500">{category.slug}</td><td className="px-5 py-4">{category.isActive ? "Active" : "Inactive"}</td><td className="px-5 py-4"><div className="flex justify-end gap-4"><Link className="font-semibold text-green-900" href={`/admin/categories/${category.id}/edit`}>Edit</Link><ConfirmDeleteForm action={deleteCategoryAction} id={category.id} label={category.name} /></div></td></tr>)}</tbody></table></div>{!list.length && <p className="p-8 text-center text-sm text-stone-500">No categories yet.</p>}</div>
  </>;
}
