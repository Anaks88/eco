import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth/guards";
import { getDb } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { formatMoney } from "@/lib/format";

export default async function MyOrdersPage() {
  const user = await requireUser();
  const list = await getDb().select().from(orders).where(eq(orders.userId, user.id)).orderBy(desc(orders.createdAt));
  return <main className="mx-auto min-h-[65vh] max-w-5xl px-5 py-10 lg:px-8"><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Your purchases</p><h1 className="mt-2 text-4xl font-semibold tracking-tight">My orders</h1>{list.length ? <div className="mt-7 space-y-3">{list.map((order) => <Link key={order.id} href={`/orders/${order.id}`} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 transition hover:border-green-800"><div><p className="font-semibold">{order.orderNumber}</p><p className="mt-1 text-sm text-stone-500">{order.createdAt.toLocaleString()}</p></div><div className="flex items-center gap-4"><span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold capitalize text-green-900">{order.status}</span><span className="font-semibold">{formatMoney(order.totalCents)}</span></div></Link>)}</div> : <div className="mt-7 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center"><p className="text-stone-600">You haven’t placed an order yet.</p><Link href="/products" className="mt-4 inline-block font-semibold text-green-900">Browse products →</Link></div>}</main>;
}
