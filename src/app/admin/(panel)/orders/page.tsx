import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { orderStatuses, orders } from "@/lib/db/schema";
import { formatMoney } from "@/lib/format";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; updated?: string; error?: string }> }) {
  const params = await searchParams;
  const validStatus = orderStatuses.includes(params.status as (typeof orderStatuses)[number]) ? params.status as (typeof orderStatuses)[number] : undefined;
  const list = await getDb().select().from(orders).where(validStatus ? eq(orders.status, validStatus) : undefined).orderBy(desc(orders.createdAt)).limit(200);
  const query = params.q?.trim().toLowerCase();
  const filtered = query ? list.filter((order) => order.orderNumber.toLowerCase().includes(query) || order.customerName.toLowerCase().includes(query) || order.customerEmail.toLowerCase().includes(query)) : list;
  return <>
    <div><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Fulfillment</p><h1 className="mt-1 text-3xl font-semibold">Orders</h1><p className="mt-2 text-sm text-stone-500">Review customer purchases and keep order status up to date.</p></div>
    {(params.updated || params.error) && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{params.error ? "That order status change is not allowed." : "Order status updated."}</p>}
    <form className="mt-6 grid gap-2 sm:grid-cols-[1fr_220px_auto]"><input name="q" defaultValue={params.q} placeholder="Search order or customer" className="h-11 rounded-xl border border-stone-300 bg-white px-3 text-sm" /><select name="status" defaultValue={params.status ?? ""} className="h-11 rounded-xl border border-stone-300 bg-white px-3 text-sm"><option value="">All statuses</option>{orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}</select><button className="rounded-xl bg-white px-5 text-sm font-semibold ring-1 ring-stone-300">Filter</button></form>
    <div className="mt-5 overflow-hidden rounded-2xl border border-stone-200 bg-white"><div className="overflow-x-auto"><table className="w-full min-w-[780px] text-left text-sm"><thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Placed</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Total</th></tr></thead><tbody className="divide-y divide-stone-100">{filtered.map((order) => <tr key={order.id}><td className="px-5 py-4"><Link href={`/admin/orders/${order.id}`} className="font-semibold text-green-950">{order.orderNumber}</Link></td><td className="px-5 py-4">{order.customerName}<p className="text-xs text-stone-500">{order.customerEmail}</p></td><td className="px-5 py-4 text-stone-600">{order.createdAt.toLocaleDateString()}</td><td className="px-5 py-4"><span className="rounded-full bg-stone-100 px-3 py-1 text-xs capitalize">{order.status}</span></td><td className="px-5 py-4 text-right font-semibold">{formatMoney(order.totalCents)}</td></tr>)}</tbody></table></div>{!filtered.length && <p className="p-8 text-center text-sm text-stone-500">No orders match the selected filters.</p>}</div>
  </>;
}
