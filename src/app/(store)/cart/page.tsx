import { CartClient } from "@/components/store/cart-client";

export default async function CartPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-10 lg:px-8"><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Your selections</p><h1 className="mt-2 mb-7 text-4xl font-semibold tracking-tight">Shopping cart</h1>{error && <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">One or more quantities changed. Please review your cart.</p>}<CartClient /></main>;
}
