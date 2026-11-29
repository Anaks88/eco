"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/store/cart-provider";

export function AddToCartButton({ productId, disabled = false, quantity = 1 }: { productId: string; disabled?: boolean; quantity?: number }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        add(productId, quantity);
        setAdded(true);
        toast.success("Added to your cart");
        window.setTimeout(() => setAdded(false), 1200);
      }}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-green-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-stone-300"
    >
      <ShoppingBag size={16} />{disabled ? "Sold out" : added ? "Added" : "Add to cart"}
    </button>
  );
}
