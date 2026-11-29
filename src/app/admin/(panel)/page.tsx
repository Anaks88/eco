import Link from "next/link";
import { count, desc, gte, ne, sum } from "drizzle-orm";
import { ArrowUpRight, Boxes, FolderTree, PackageCheck, Users } from "lucide-react";
import { getDb } from "@/lib/db";
import { categories, orders, products, users } from "@/lib/db/schema";
import { formatMoney } from "@/lib/format";

export default async function AdminDashboardPage() {
  const db = getDb();
  const startOfWindow = new Date();
  startOfWindow.setHours(0, 0, 0, 0);
  startOfWindow.setDate(startOfWindow.getDate() - 6);
  const [[productCount], [categoryCount], [orderCount], [userCount], [revenue], recentOrders, weekOrders, statusCounts] = await Promise.all([
    db.select({ value: count() }).from(products),
    db.select({ value: count() }).from(categories),
    db.select({ value: count() }).from(orders),
    db.select({ value: count() }).from(users).where(ne(users.role, "admin")),
    db.select({ value: sum(orders.totalCents) }).from(orders).where(ne(orders.status, "cancelled")),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6),
    db.select({ createdAt: orders.createdAt, totalCents: orders.totalCents }).from(orders).where(gte(orders.createdAt, startOfWindow)),
    db.select({ status: orders.status, value: count() }).from(orders).groupBy(orders.status),
  ]);
  const dailySales = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startOfWindow);
    date.setDate(startOfWindow.getDate() + index);
    const matching = weekOrders.filter((order) => order.createdAt.toDateString() === date.toDateString());
    return { date, total: matching.reduce((total, order) => total + order.totalCents, 0), count: matching.length };
  });
  const maxDailySales = Math.max(1, ...dailySales.map((day) => day.total));
  const stats = [
    { label: "Products", value: productCount.value, icon: Boxes, href: "/admin/products" },
    { label: "Categories", value: categoryCount.value, icon: FolderTree, href: "/admin/categories" },
    { label: "Orders", value: orderCount.value, icon: PackageCheck, href: "/admin/orders" },
    { label: "Customers", value: userCount.value, icon: Users, href: "/admin/users" },
  ];
  return <>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Store overview</p><h1 className="mt-1 text-3xl font-semibold tracking-tight">Dashboard</h1><p className="mt-2 text-sm text-stone-500">A live snapshot of your store.</p></div><Link href="/admin/products/new" className="rounded-full bg-green-950 px-5 py-3 text-sm font-semibold text-white hover:bg-green-900">Add a product</Link></div>
    <section className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map(({ label, value, icon: Icon, href }) => <Link key={label} href={href} className="rounded-2xl border border-stone-200 bg-white p-5 transition hover:shadow-md"><div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-xl bg-green-50 text-green-900"><Icon size={19} /></span><ArrowUpRight size={17} className="text-stone-400" /></div><p className="mt-5 text-3xl font-semibold">{value}</p><p className="mt-1 text-sm text-stone-500">{label}</p></Link>)}
      <article className="rounded-2xl bg-green-950 p-5 text-white sm:col-span-2"><p className="text-sm text-green-100/80">Total order revenue</p><p className="mt-3 text-3xl font-semibold">{formatMoney(Number(revenue.value ?? 0))}</p><p className="mt-1 text-xs text-green-100/70">Excludes cancelled orders · cash on delivery</p></article>
    </section>
    <section className="mt-8 rounded-2xl border border-stone-200 bg-white"><div className="flex items-center justify-between border-b border-stone-100 px-5 py-4"><div><h2 className="font-semibold">Recent orders</h2><p className="mt-1 text-xs text-stone-500">Latest customer purchases</p></div><Link href="/admin/orders" className="text-sm font-semibold text-green-900">View all →</Link></div>
      {recentOrders.length ? <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Total</th></tr></thead><tbody className="divide-y divide-stone-100">{recentOrders.map((order) => <tr key={order.id}><td className="px-5 py-4"><Link className="font-semibold text-green-950" href={`/admin/orders/${order.id}`}>{order.orderNumber}</Link></td><td className="px-5 py-4">{order.customerName}<p className="text-xs text-stone-500">{order.customerEmail}</p></td><td className="px-5 py-4 text-stone-600">{order.createdAt.toLocaleDateString()}</td><td className="px-5 py-4"><span className="rounded-full bg-stone-100 px-3 py-1 text-xs capitalize">{order.status}</span></td><td className="px-5 py-4 text-right font-semibold">{formatMoney(order.totalCents)}</td></tr>)}</tbody></table></div> : <p className="p-8 text-center text-sm text-stone-500">Customer orders will appear here.</p>}
    </section>
    <section className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="rounded-2xl border border-stone-200 bg-white p-5"><div className="flex items-start justify-between"><div><h2 className="font-semibold">Sales overview</h2><p className="mt-1 text-xs text-stone-500">Order value over the last seven days</p></div><span className="text-xs text-stone-500">COD</span></div><div className="mt-6 grid h-36 grid-cols-7 items-end gap-3">{dailySales.map((day) => <div key={day.date.toISOString()} className="flex h-full flex-col items-center justify-end gap-2"><div title={`${day.count} orders`} className="w-full max-w-10 rounded-t-lg bg-green-800/80" style={{ height: `${day.total ? Math.max(8, (day.total / maxDailySales) * 100) : 2}%` }} /><span className="text-[10px] text-stone-500">{day.date.toLocaleDateString("en-US", { weekday: "short" })}</span></div>)}</div></div>
      <div className="rounded-2xl border border-stone-200 bg-white p-5"><h2 className="font-semibold">Order status</h2><div className="mt-4 space-y-3">{statusCounts.length ? statusCounts.map((entry) => <div key={entry.status} className="flex items-center justify-between text-sm"><span className="capitalize text-stone-600">{entry.status}</span><span className="font-semibold">{entry.value}</span></div>) : <p className="text-sm text-stone-500">No orders yet.</p>}</div></div>
    </section>
    <p className="mt-4 text-xs text-stone-500">Revenue is the total of non-cancelled COD orders. No online payment is collected.</p>
  </>;
}
