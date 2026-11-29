import Link from "next/link";
import { CheckoutForm } from "@/components/store/checkout-form";
import { requireUser } from "@/lib/auth/guards";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser("/checkout");
  const { error } = await searchParams;
  return <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-10 lg:px-8"><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Almost yours</p><h1 className="mt-2 mb-2 text-4xl font-semibold tracking-tight">Checkout</h1><p className="mb-7 text-sm text-stone-600">Confirm delivery details and pay with cash on delivery.</p>{error && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error === "invalid" ? "Please review the delivery details and cart." : "We could not confirm stock. Review the cart and try again."}</p>}<CheckoutForm user={{ name: user.name, email: user.email, phone: user.phone }} /><p className="mt-5 text-center text-xs text-stone-500"><Link href="/cart" className="underline">Return to cart</Link></p></main>;
}
