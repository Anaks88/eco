import Image from "next/image";
import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { getActiveCategories } from "@/lib/db/catalog";
import type { Category } from "@/lib/db/schema";

export default async function CategoriesPage() {
  let categories: Category[] = [];
  try { categories = await getActiveCategories(); } catch { /* Connect Turso to load categories. */ }
  return (
    <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-10 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Browse by category</p><h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-950">Categories</h1>
      {categories.length ? <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{categories.map((category, index) => <Link key={category.id} href={`/categories/${category.slug}`} className={`group overflow-hidden rounded-2xl ${["bg-[#edf2e8]", "bg-[#f3ede2]", "bg-[#e9eff0]", "bg-[#f2e9e5]"][index % 4]}`}>
        <div className="relative aspect-[4/3]">{category.imageUrl ? <Image src={category.imageUrl} alt={category.name} fill unoptimized sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition group-hover:scale-105" /> : <div className="grid h-full place-items-center text-green-900/50"><ImageIcon size={34} /></div>}</div>
        <div className="p-4"><h2 className="font-semibold text-stone-900 group-hover:text-green-900">{category.name}</h2><p className="mt-1 line-clamp-2 text-sm text-stone-600">{category.description || "Explore the collection"}</p></div>
      </Link>)}</div> : <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500">Categories will appear here after they’re added in the admin dashboard.</div>}
    </main>
  );
}
