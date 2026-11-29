import { ProductForm } from "@/components/admin/product-form";
import { getDb } from "@/lib/db";
import { categories } from "@/lib/db/schema";

export default async function NewProductPage() {
  const categoryList = await getDb().select().from(categories).orderBy(categories.name);
  return <><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Catalog</p><h1 className="mt-1 mb-6 text-3xl font-semibold">Add product</h1><ProductForm categories={categoryList} /></>;
}
