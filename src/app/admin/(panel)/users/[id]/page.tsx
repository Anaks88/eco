import Link from "next/link";
import { and, desc, eq, ne } from "drizzle-orm";
import { notFound } from "next/navigation";
import { updateUserStatusAction } from "@/actions/admin";
import { getDb } from "@/lib/db";
import { orders, users } from "@/lib/db/schema";
import { formatMoney } from "@/lib/format";

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [user] = await getDb().select().from(users).where(and(eq(users.id, id), ne(users.role, "admin"))).limit(1);
  if (!user) notFound();
  const history = await getDb().select().from(orders).where(eq(orders.userId, id)).orderBy(desc(orders.createdAt));
  return <><Link href="/admin/users" className="text-sm font-semibold text-green-900">← Customers</Link><div className="mt-5 flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Customer profile</p><h1 className="mt-1 text-3xl font-semibold">{user.name}</h1><p className="mt-2 text-sm text-stone-500">Joined {user.createdAt.toLocaleDateString()}</p></div><form action={updateUserStatusAction}><input type="hidden" name="id" value={user.id} /><input type="hidden" name="isActive" value={user.isActive ? "false" : "true"} /><button className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold">{user.isActive ? "Deactivate account" : "Activate account"}</button></form></div>
    <div className="mt-6 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border border-stone-200 bg-white p-5"><p className="text-xs uppercase text-stone-500">Email</p><p className="mt-2 font-medium">{user.email}</p></div><div className="rounded-2xl border border-stone-200 bg-white p-5"><p className="text-xs uppercase text-stone-500">Phone</p><p className="mt-2 font-medium">{user.phone || "Not provided"}</p></div><div className="rounded-2xl border border-stone-200 bg-white p-5"><p className="text-xs uppercase text-stone-500">Status</p><p className="mt-2 font-medium">{user.isActive ? "Active" : "Inactive"}</p></div></div>
    <section className="mt-7 rounded-2xl border border-stone-200 bg-white"><div className="border-b border-stone-100 p-5"><h2 className="font-semibold">Order history</h2><p className="mt-1 text-sm text-stone-500">{history.length} order{history.length === 1 ? "" : "s"} · {formatMoney(history.reduce((total, order) => total + order.totalCents, 0))} lifetime value</p></div>{history.length ? <div className="divide-y divide-stone-100">{history.map((order) => <Link key={order.id} href={`/admin/orders/${order.id}`} className="flex items-center justify-between gap-4 p-5 text-sm hover:bg-stone-50"><span><span className="font-semibold">{order.orderNumber}</span><span className="ml-3 text-stone-500">{order.createdAt.toLocaleDateString()}</span></span><span className="flex items-center gap-4"><span className="rounded-full bg-stone-100 px-3 py-1 text-xs capitalize">{order.status}</span><strong>{formatMoney(order.totalCents)}</strong></span></Link>)}</div> : <p className="p-7 text-sm text-stone-500">No purchases yet.</p>}</section>
  </>;
}
