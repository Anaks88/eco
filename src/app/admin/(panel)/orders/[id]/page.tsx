import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { updateOrderStatusAction } from "@/actions/admin";
import { getDb } from "@/lib/db";
import { orderItems, orderStatuses, orders } from "@/lib/db/schema";
import { formatMoney } from "@/lib/format";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [order] = await getDb().select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) notFound();
  const items = await getDb().select().from(orderItems).where(eq(orderItems.orderId, id)).orderBy(asc(orderItems.productName));
  return <><Link href="/admin/orders" className="text-sm font-semibold text-green-900">← All orders</Link><div className="mt-5 flex flex-wrap items-start justify-between gap-5"><div><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Order</p><h1 className="mt-1 text-3xl font-semibold">{order.orderNumber}</h1><p className="mt-2 text-sm text-stone-500">Placed {order.createdAt.toLocaleString()}</p></div><form action={updateOrderStatusAction} className="flex items-center gap-2"><input type="hidden" name="id" value={order.id} /><select name="status" defaultValue={order.status} className="h-11 rounded-xl border border-stone-300 bg-white px-3 text-sm">{orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}</select><button className="h-11 rounded-xl bg-green-950 px-4 text-sm font-semibold text-white">Update status</button></form></div>
    <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px]"><section className="rounded-2xl border border-stone-200 bg-white p-5"><h2 className="font-semibold">Products ordered</h2><div className="mt-3 divide-y divide-stone-100">{items.map((item) => <div key={item.id} className="flex justify-between gap-4 py-4 text-sm"><div><p className="font-semibold">{item.productName}</p><p className="mt-1 text-stone-500">{formatMoney(item.unitPriceCents)} × {item.quantity}</p></div><span className="font-semibold">{formatMoney(item.lineTotalCents)}</span></div>)}</div><div className="flex justify-between border-t border-stone-200 pt-4 font-semibold"><span>Total</span><span>{formatMoney(order.totalCents)}</span></div></section>
      <aside className="space-y-4"><section className="rounded-2xl border border-stone-200 bg-white p-5"><h2 className="font-semibold">Customer</h2><p className="mt-3 text-sm font-medium">{order.customerName}</p><p className="mt-1 text-sm text-stone-600">{order.customerEmail}</p><p className="mt-1 text-sm text-stone-600">{order.phone}</p><p className="mt-4 text-sm leading-6 text-stone-600">{order.address}<br />{order.city}, {order.region} {order.postalCode}</p></section><section className="rounded-2xl border border-stone-200 bg-white p-5"><h2 className="font-semibold">Payment</h2><p className="mt-2 text-sm capitalize text-stone-600">Cash on delivery</p><p className="mt-1 text-xs text-stone-500">No online payment collected.</p></section></aside>
    </div>
  </>;
}
