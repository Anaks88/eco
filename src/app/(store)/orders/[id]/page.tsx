import Link from "next/link";
import { and, asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { cancelOrderAction } from "@/actions/orders";
import { ClearCart } from "@/components/store/clear-cart";
import { requireUser } from "@/lib/auth/guards";
import { getDb } from "@/lib/db";
import { orderItems, orders } from "@/lib/db/schema";
import { formatMoney } from "@/lib/format";

export default async function OrderDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string; cancelled?: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const [order] = await getDb().select().from(orders).where(and(eq(orders.id, id), eq(orders.userId, user.id))).limit(1);
  if (!order) notFound();
  const items = await getDb().select().from(orderItems).where(eq(orderItems.orderId, id)).orderBy(asc(orderItems.productName));
  return <main className="mx-auto min-h-[65vh] max-w-4xl px-5 py-10 lg:px-8">
    {query.placed && <ClearCart />}
    <Link href="/orders" className="text-sm font-semibold text-green-900">← My orders</Link>
    <div className="mt-5 flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Order details</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">{order.orderNumber}</h1><p className="mt-2 text-sm text-stone-500">Placed {order.createdAt.toLocaleString()}</p></div><span className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold capitalize text-green-900">{order.status}</span></div>
    {query.placed && <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-900">Your order is confirmed. We’ll contact you with delivery updates.</p>}
    {query.cancelled && <p className="mt-5 rounded-xl bg-stone-100 p-4 text-sm text-stone-700">Your order has been cancelled.</p>}
    <section className="mt-7 rounded-2xl border border-stone-200 bg-white p-5 sm:p-7"><h2 className="text-lg font-semibold">Items</h2><div className="mt-3 divide-y divide-stone-100">{items.map((item) => <div key={item.id} className="flex justify-between gap-4 py-4 text-sm"><div><p className="font-medium">{item.productName}</p><p className="mt-1 text-stone-500">{formatMoney(item.unitPriceCents)} × {item.quantity}</p></div><span className="font-semibold">{formatMoney(item.lineTotalCents)}</span></div>)}</div><div className="mt-4 flex justify-between border-t border-stone-200 pt-4 text-lg font-semibold"><span>Total · cash on delivery</span><span>{formatMoney(order.totalCents)}</span></div></section>
    <section className="mt-5 rounded-2xl border border-stone-200 bg-white p-5 sm:p-7"><h2 className="text-lg font-semibold">Delivery address</h2><p className="mt-3 text-sm leading-6 text-stone-600">{order.customerName}<br />{order.address}<br />{order.city}, {order.region} {order.postalCode}<br />{order.phone}<br />{order.customerEmail}</p></section>
    {order.status === "pending" && <form action={cancelOrderAction} className="mt-5"><input type="hidden" name="orderId" value={order.id} /><button className="rounded-full border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50">Cancel this order</button></form>}
  </main>;
}
