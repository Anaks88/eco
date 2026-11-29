import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { CategoryForm } from "@/components/admin/category-form";
import { getDb } from "@/lib/db";
import { categories } from "@/lib/db/schema";

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [category] = await getDb().select().from(categories).where(eq(categories.id, id)).limit(1);
  if (!category) notFound();
  return <><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Catalog</p><h1 className="mt-1 mb-6 text-3xl font-semibold">Edit category</h1><CategoryForm category={category} /></>;
}
