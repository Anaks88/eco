"use client";

import { placeOrderAction } from "@/actions/orders";
import { CartClient } from "@/components/store/cart-client";
import { useCart } from "@/components/store/cart-provider";

export function CheckoutForm({ user }: { user: { name: string; email: string; phone: string | null } }) {
  const { items } = useCart();
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
      <form action={placeOrderAction} className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-semibold">Delivery information</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium sm:col-span-2">Full name<input required name="customerName" defaultValue={user.name} maxLength={120} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 px-3 outline-none focus:border-green-800" /></label>
          <label className="text-sm font-medium">Email<input required type="email" name="customerEmail" defaultValue={user.email} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 px-3 outline-none focus:border-green-800" /></label>
          <label className="text-sm font-medium">Phone<input required name="phone" defaultValue={user.phone ?? ""} maxLength={40} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 px-3 outline-none focus:border-green-800" /></label>
          <label className="text-sm font-medium sm:col-span-2">Street address<input required name="address" maxLength={300} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 px-3 outline-none focus:border-green-800" /></label>
          <label className="text-sm font-medium">City<input required name="city" maxLength={100} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 px-3 outline-none focus:border-green-800" /></label>
          <label className="text-sm font-medium">State / region<input required name="region" maxLength={100} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 px-3 outline-none focus:border-green-800" /></label>
          <label className="text-sm font-medium">Postal code<input required name="postalCode" maxLength={20} className="mt-1.5 h-11 w-full rounded-xl border border-stone-300 px-3 outline-none focus:border-green-800" /></label>
        </div>
        <div className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-950"><p className="font-semibold">Cash on delivery</p><p className="mt-1 text-green-900/80">Pay when your order arrives. No online payment is collected.</p></div>
        <input type="hidden" name="items" value={JSON.stringify(items)} />
        <button disabled={!items.length} className="mt-6 h-12 w-full rounded-full bg-green-900 text-sm font-semibold text-white hover:bg-green-800 disabled:bg-stone-300">Place order</button>
      </form>
      <aside><h2 className="mb-3 text-xl font-semibold">Your items</h2><CartClient checkout /></aside>
    </div>
  );
}
