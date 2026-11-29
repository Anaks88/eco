import Link from "next/link";
import { registerAction } from "@/actions/auth";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-lg items-center px-5 py-12">
      <section className="w-full rounded-3xl border border-stone-200 bg-white p-7 shadow-sm sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Join the community</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Create your account</h1>
        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error === "exists" ? "An account already uses this email. Please sign in." : "Please check your details and try again."}</p>}
        <form action={registerAction} className="mt-7 space-y-4">
          <label className="block text-sm font-medium">Full name<input required minLength={2} maxLength={100} name="name" autoComplete="name" className="mt-1.5 h-12 w-full rounded-xl border border-stone-300 px-4 outline-none focus:border-green-800" /></label>
          <label className="block text-sm font-medium">Email<input required name="email" type="email" autoComplete="email" className="mt-1.5 h-12 w-full rounded-xl border border-stone-300 px-4 outline-none focus:border-green-800" /></label>
          <label className="block text-sm font-medium">Password<input required minLength={10} maxLength={72} name="password" type="password" autoComplete="new-password" className="mt-1.5 h-12 w-full rounded-xl border border-stone-300 px-4 outline-none focus:border-green-800" /><span className="mt-1 block text-xs text-stone-500">Use 10–72 characters.</span></label>
          <button className="h-12 w-full rounded-xl bg-green-900 text-sm font-semibold text-white hover:bg-green-800">Create account</button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">Already registered? <Link href="/login" className="font-semibold text-green-900">Sign in</Link></p>
      </section>
    </main>
  );
}
