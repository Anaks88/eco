import Image from "next/image";
import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/db/schema";
import { AddToCartButton } from "@/components/store/add-to-cart-button";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-stone-900/5">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-stone-100">
        {product.imageUrl ? (
          <Image src={product.imageUrl} alt={product.name} fill unoptimized sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="grid h-full place-items-center text-stone-300"><ImageIcon size={34} /></span>
        )}
        {product.compareAtCents && product.compareAtCents > product.priceCents && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-green-900">Sale</span>
        )}
      </Link>
      <div className="p-4 sm:p-5">
        <Link href={`/products/${product.slug}`} className="line-clamp-1 font-semibold text-stone-900 hover:text-green-900">{product.name}</Link>
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-semibold text-stone-900">{formatMoney(product.priceCents)}</span>
            {product.compareAtCents && product.compareAtCents > product.priceCents && <span className="text-xs text-stone-400 line-through">{formatMoney(product.compareAtCents)}</span>}
          </div>
          <span className="text-xs text-stone-500">{product.stock > 0 ? `${product.stock} left` : "Sold out"}</span>
        </div>
        <div className="mt-4"><AddToCartButton productId={product.id} disabled={product.stock < 1} /></div>
      </div>
    </article>
  );
}
