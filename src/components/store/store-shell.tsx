"use client";

import Link from "next/link";
import { Leaf, ShoppingBag } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { CartProvider, useCart } from "@/components/store/cart-provider";
import type { UserRole } from "@/lib/db/schema";

type StoreUser = { id: string; name: string; email: string; role: UserRole } | null;

function StoreHeader({ user }: { user: StoreUser }) {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#fafaf9]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-5 px-5 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight" aria-label="Eco Market home">
          <span className="grid size-9 place-items-center rounded-xl bg-green-900 text-white"><Leaf size={19} /></span>
          <span>eco<span className="text-green-800">market</span></span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-stone-600 md:flex">
          <Link className="transition hover:text-green-900" href="/products">Shop</Link>
          <Link className="transition hover:text-green-900" href="/categories">Categories</Link>
          {user && <Link className="transition hover:text-green-900" href="/orders">My orders</Link>}
        </nav>
        <div className="flex items-center gap-2 sm:gap-4">
          {user ? (
            <>
              <Link href="/account" className="hidden max-w-28 truncate text-sm font-medium text-stone-600 hover:text-green-900 sm:block">Hi, {user.name.split(" ")[0]}</Link>
              {user.role === "admin" && <Link href="/admin" className="hidden text-sm font-semibold text-green-900 lg:block">Admin</Link>}
              <form action={logoutAction} className="hidden sm:block"><button className="text-sm text-stone-500 hover:text-stone-900">Log out</button></form>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden text-sm font-medium text-stone-600 hover:text-stone-900 sm:block">Log in</Link>
              <Link href="/register" className="hidden rounded-full bg-green-900 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 sm:block">Create account</Link>
            </>
          )}
          <Link href="/cart" aria-label={`Shopping cart, ${count} items`} className="relative grid size-10 place-items-center rounded-full border border-stone-200 bg-white text-stone-800 hover:border-green-800">
            <ShoppingBag size={18} />
            {count > 0 && <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-green-800 px-1 text-[10px] font-bold text-white">{count}</span>}
          </Link>
        </div>
      </div>
      <nav className="flex gap-5 overflow-x-auto border-t border-stone-200/70 px-5 py-2 text-xs font-medium text-stone-600 md:hidden">
        <Link href="/products">Shop</Link><Link href="/categories">Categories</Link>
        {user ? <><Link href="/account">Account</Link><Link href="/orders">Orders</Link><form action={logoutAction}><button>Log out</button></form></> : <><Link href="/login">Log in</Link><Link href="/register">Register</Link></>}
        {user?.role === "admin" && <Link href="/admin">Admin</Link>}
      </nav>
    </header>
  );
}

export function StoreShell({ user, children }: { user: StoreUser; children: React.ReactNode }) {
  return (
    <CartProvider>
      <StoreHeader user={user} />
      {children}
      <footer className="mt-20 border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-8 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <span>Eco Market · Thoughtful everyday goods</span><span>Secure checkout · Cash on delivery</span>
        </div>
      </footer>
    </CartProvider>
  );
}
