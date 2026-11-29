import Link from "next/link";
import { loginAction } from "@/actions/auth";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center bg-stone-100 px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-xl shadow-stone-900/5">
        <Link href="/" className="text-sm font-semibold text-green-900">← Eco Market</Link>
        <p className="mt-7 text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Store administration</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Admin sign in</h1>
        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error === "throttled" ? "Too many attempts. Try again in 15 minutes." : "The admin email or password is incorrect, or this account is inactive."}</p>}
        <form action={loginAction} className="mt-7 space-y-4">
          <input type="hidden" name="admin" value="true" />
          <label className="block text-sm font-medium">Admin email<input required name="email" type="email" autoComplete="username" className="mt-1.5 h-12 w-full rounded-xl border border-stone-300 px-4 outline-none focus:border-green-800" /></label>
          <label className="block text-sm font-medium">Password<input required name="password" type="password" autoComplete="current-password" className="mt-1.5 h-12 w-full rounded-xl border border-stone-300 px-4 outline-none focus:border-green-800" /></label>
          <button className="h-12 w-full rounded-xl bg-green-950 text-sm font-semibold text-white hover:bg-green-900">Sign in securely</button>
        </form>
        <p className="mt-6 text-center text-xs text-stone-500">Admin accounts are created through the secure bootstrap command.</p>
      </section>
    </main>
  );
}
