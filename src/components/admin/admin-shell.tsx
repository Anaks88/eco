import Link from "next/link";
import { BarChart3, Boxes, FolderTree, LogOut, PackageSearch, Users } from "lucide-react";
import { logoutAction } from "@/actions/auth";

const navigation = [
  { href: "/admin", label: "Overview", icon: BarChart3 },
  { href: "/admin/products", label: "Products", icon: Boxes },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: PackageSearch },
  { href: "/admin/users", label: "Customers", icon: Users },
];

export function AdminShell({ children, name }: { children: React.ReactNode; name: string }) {
  return <div className="min-h-screen bg-stone-100 lg:grid lg:grid-cols-[250px_1fr]">
    <aside className="hidden border-r border-stone-200 bg-white lg:flex lg:flex-col">
      <Link href="/admin" className="flex h-16 items-center gap-3 border-b border-stone-200 px-6 font-semibold"><span className="grid size-9 place-items-center rounded-xl bg-green-950 text-white">E</span> Eco Market <span className="text-xs font-normal text-stone-400">Admin</span></Link>
      <nav className="flex-1 space-y-1 p-4">{navigation.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-600 transition hover:bg-green-50 hover:text-green-950"><Icon size={18} />{label}</Link>)}</nav>
      <Link href="/" className="border-t border-stone-200 px-6 py-4 text-sm text-stone-500 hover:text-green-900">← View storefront</Link>
    </aside>
    <div className="min-w-0">
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-stone-200 bg-white/95 px-5 backdrop-blur lg:px-8">
        <div><p className="text-xs text-stone-500">Eco Market / Admin</p><p className="font-semibold text-stone-900">Store dashboard</p></div>
        <div className="flex items-center gap-3"><span className="hidden text-sm text-stone-600 sm:block">{name}</span><Link href="/account" className="text-sm font-medium text-stone-600 hover:text-green-900">Profile</Link><form action={logoutAction}><button aria-label="Log out" className="grid size-10 place-items-center rounded-full border border-stone-200 text-stone-600 hover:bg-stone-50"><LogOut size={17} /></button></form></div>
      </header>
      <nav className="flex gap-2 overflow-x-auto border-b border-stone-200 bg-white px-4 py-2 lg:hidden">{navigation.map(({ href, label }) => <Link key={href} href={href} className="whitespace-nowrap rounded-full bg-stone-100 px-3 py-2 text-xs font-medium text-stone-700">{label}</Link>)}</nav>
      <main className="mx-auto max-w-[1500px] p-5 sm:p-7 lg:p-9">{children}</main>
    </div>
  </div>;
}
