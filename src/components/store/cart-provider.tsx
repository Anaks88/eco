"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

export type CartLine = { productId: string; quantity: number };
type CartContextValue = {
  items: CartLine[];
  count: number;
  add: (productId: string, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "eco-market-cart-v1";
const CartContext = createContext<CartContextValue | null>(null);
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot() {
  return localStorage.getItem(STORAGE_KEY) ?? "[]";
}

function getServerSnapshot() {
  return "[]";
}

function saveCart(items: CartLine[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  listeners.forEach((listener) => listener());
}

function parseCart(value: string): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((line): line is CartLine =>
      typeof line?.productId === "string" && Number.isInteger(line?.quantity) && line.quantity > 0,
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const items = useMemo(() => parseCart(snapshot), [snapshot]);

  const add = useCallback((productId: string, quantity = 1) => {
    const current = parseCart(getSnapshot());
    const found = current.find((line) => line.productId === productId);
    saveCart(found
      ? current.map((line) => line.productId === productId ? { ...line, quantity: Math.min(99, line.quantity + quantity) } : line)
      : [...current, { productId, quantity: Math.min(99, quantity) }]);
  }, []);
  const setQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      saveCart(parseCart(getSnapshot()).filter((line) => line.productId !== productId));
      return;
    }
    saveCart(parseCart(getSnapshot()).map((line) => line.productId === productId
      ? { ...line, quantity: Math.min(99, quantity) }
      : line));
  }, []);
  const remove = useCallback((productId: string) => saveCart(parseCart(getSnapshot()).filter((line) => line.productId !== productId)), []);
  const clear = useCallback(() => saveCart([]), []);
  const count = items.reduce((sum, line) => sum + line.quantity, 0);
  const value = useMemo(() => ({ items, count, add, setQuantity, remove, clear }), [items, count, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider.");
  return value;
}
