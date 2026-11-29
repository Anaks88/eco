"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCart } from "@/components/store/cart-provider";

export function ProductDetailActions({ productId, stock }: { productId: string; stock: number }) {
  const [quantity, setQuantity] = useState(1);
  const { add } = useCart();
  const router = useRouter();
  const unavailable = stock < 1;
  const addToCart = () => {
    if (unavailable) return;
    add(productId, quantity);
    toast.success("Added to your cart");
    router.push("/cart");
  };
  const buyNow = () => {
    if (unavailable) return;
    add(productId, quantity);
    router.push("/checkout");
  };
  return (
    <div className="mt-7 flex flex-wrap items-center gap-3">
      <div className="flex h-12 items-center rounded-full border border-stone-300 bg-white">
        <button type="button" aria-label="Decrease quantity" className="grid size-11 place-items-center text-lg" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
        <span className="min-w-8 text-center text-sm font-semibold">{quantity}</span>
        <button type="button" aria-label="Increase quantity" className="grid size-11 place-items-center text-lg" onClick={() => setQuantity((value) => Math.min(stock, value + 1))} disabled={quantity >= stock}>+</button>
      </div>
      <button type="button" onClick={addToCart} disabled={unavailable} className="h-12 rounded-full bg-green-900 px-6 text-sm font-semibold text-white hover:bg-green-800 disabled:bg-stone-300">{unavailable ? "Sold out" : "Add to cart"}</button>
      <button type="button" onClick={buyNow} disabled={unavailable} className="h-12 rounded-full border border-green-900 px-6 text-sm font-semibold text-green-950 hover:bg-green-50 disabled:border-stone-300 disabled:text-stone-400">Buy now</button>
    </div>
  );
}
