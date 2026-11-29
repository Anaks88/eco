import Link from "next/link";
import { loginAction } from "@/actions/auth";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const params = await searchParams;
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-lg items-center px-5 py-12">
      <section className="w-full rounded-3xl border border-stone-200 bg-white p-7 shadow-sm sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Welcome back</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Sign in to your account</h1>
        {params.error && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{params.error === "throttled" ? "Too many attempts. Try again in 15 minutes." : "Email or password is incorrect, or your account is inactive."}</p>}
        <form action={loginAction} className="mt-7 space-y-4">
          <input type="hidden" name="next" value={params.next ?? ""} />
          <label className="block text-sm font-medium">Email<input required name="email" type="email" autoComplete="email" className="mt-1.5 h-12 w-full rounded-xl border border-stone-300 px-4 outline-none focus:border-green-800" /></label>
          <label className="block text-sm font-medium">Password<input required name="password" type="password" autoComplete="current-password" className="mt-1.5 h-12 w-full rounded-xl border border-stone-300 px-4 outline-none focus:border-green-800" /></label>
          <button className="h-12 w-full rounded-xl bg-green-900 text-sm font-semibold text-white hover:bg-green-800">Sign in</button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">New to Eco Market? <Link href="/register" className="font-semibold text-green-900">Create an account</Link></p>
        <p className="mt-4 text-center text-xs text-stone-400"><Link href="/admin/login" className="hover:text-green-900">Admin sign in</Link></p>
      </section>
    </main>
  );
}
