"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ImageIcon, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/components/store/cart-provider";
import { formatMoney } from "@/lib/format";

type CartProduct = { id: string; name: string; slug: string; priceCents: number; compareAtCents: number | null; imageUrl: string | null; stock: number; isActive: boolean };

export function CartClient({ checkout = false }: { checkout?: boolean }) {
  const { items, setQuantity, remove } = useCart();
  const [response, setResponse] = useState<{ ids: string; products: CartProduct[] }>({ ids: "", products: [] });
  const ids = items.map((item) => item.productId).sort().join(",");
  const loading = Boolean(ids) && response.ids !== ids;

  useEffect(() => {
    let cancelled = false;
    if (!ids) return;
    const params = new URLSearchParams();
    ids.split(",").forEach((id) => params.append("id", id));
    fetch(`/api/products?${params.toString()}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("catalog unavailable");
        return response.json() as Promise<{ products: CartProduct[] }>;
      })
      .then((result) => { if (!cancelled) setResponse({ ids, products: result.products }); })
      .catch(() => { if (!cancelled) setResponse({ ids, products: [] }); });
    return () => { cancelled = true; };
  }, [ids]);

  const productMap = useMemo(() => new Map((response.ids === ids ? response.products : []).map((product) => [product.id, product])), [response, ids]);
  const subtotal = items.reduce((sum, item) => sum + (productMap.get(item.productId)?.priceCents ?? 0) * item.quantity, 0);
  const missingCount = items.filter((item) => !productMap.has(item.productId)).length;

  if (loading) return <div className="rounded-2xl bg-white p-8 text-sm text-stone-500">Loading your cart…</div>;
  if (!items.length) return <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center"><h2 className="text-xl font-semibold">Your cart is waiting</h2><p className="mt-2 text-sm text-stone-500">Add something thoughtful to get started.</p><Link href="/products" className="mt-5 inline-block rounded-full bg-green-900 px-5 py-3 text-sm font-semibold text-white">Browse products</Link></div>;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_330px]">
      <div className="space-y-3">
        {items.map((line) => {
          const product = productMap.get(line.productId);
          if (!product) return <div key={line.productId} className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm"><span>This item is no longer available.</span><button type="button" onClick={() => remove(line.productId)} className="font-semibold text-stone-700">Remove</button></div>;
          const unavailable = !product.isActive || product.stock < 1;
          return <article key={line.productId} className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-3 sm:p-4">
            <Link href={`/products/${product.slug}`} className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-stone-100 sm:size-28">{product.imageUrl ? <Image src={product.imageUrl} alt={product.name} fill unoptimized className="object-cover" /> : <ImageIcon className="text-stone-300" />}</Link>
            <div className="min-w-0 flex-1"><Link href={`/products/${product.slug}`} className="line-clamp-1 font-semibold text-stone-900">{product.name}</Link><p className="mt-1 text-sm font-medium text-stone-700">{formatMoney(product.priceCents)}</p>{unavailable && <p className="mt-1 text-xs text-red-700">Out of stock</p>}
              <div className="mt-3 flex items-center justify-between gap-3"><div className="flex h-9 items-center rounded-full border border-stone-200"><button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(line.productId, line.quantity - 1)} className="grid size-9 place-items-center"><Minus size={13} /></button><span className="w-7 text-center text-xs">{line.quantity}</span><button type="button" aria-label="Increase quantity" disabled={line.quantity >= product.stock} onClick={() => setQuantity(line.productId, line.quantity + 1)} className="grid size-9 place-items-center disabled:text-stone-300"><Plus size={13} /></button></div><button type="button" onClick={() => remove(line.productId)} className="grid size-9 place-items-center text-stone-400 hover:text-red-700" aria-label={`Remove ${product.name}`}><Trash2 size={16} /></button></div>
            </div>
            <span className="hidden whitespace-nowrap text-sm font-semibold sm:block">{formatMoney(product.priceCents * line.quantity)}</span>
          </article>;
        })}
      </div>
      {!checkout && <aside className="rounded-2xl border border-stone-200 bg-white p-5"><h2 className="text-lg font-semibold">Order summary</h2><div className="mt-4 flex justify-between text-sm text-stone-600"><span>Subtotal</span><span>{formatMoney(subtotal)}</span></div><div className="mt-2 flex justify-between text-sm text-stone-600"><span>Shipping</span><span>Calculated at checkout</span></div><div className="mt-4 border-t border-stone-200 pt-4"><div className="flex justify-between font-semibold"><span>Estimated total</span><span>{formatMoney(subtotal)}</span></div><p className="mt-2 text-xs text-stone-500">Final availability and prices are checked when you place your order.</p></div><Link href="/checkout" className={`mt-5 block rounded-full px-5 py-3 text-center text-sm font-semibold text-white ${missingCount ? "pointer-events-none bg-stone-300" : "bg-green-900 hover:bg-green-800"}`}>Continue to checkout</Link></aside>}
    </div>
  );
}
