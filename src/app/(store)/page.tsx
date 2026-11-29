import Link from "next/link";
import { ArrowRight, Leaf, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { getActiveCategories, getActiveProducts } from "@/lib/db/catalog";

export default async function HomePage() {
  const [featuredProducts, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <main>
      <section className="relative mx-auto grid max-w-7xl items-center gap-8 overflow-hidden px-5 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-green-900/10 bg-green-50 px-3.5 py-2 text-sm font-medium text-green-900"><Sparkles size={15} /> A little more thoughtful</span>
          <h1 className="mt-6 max-w-2xl text-5xl font-semibold leading-[1.02] tracking-[-0.06em] text-stone-950 sm:text-6xl lg:text-7xl">Everyday goods,<br /><span className="font-serif font-normal italic text-green-900">a little greener.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-stone-600">Discover considered essentials for your home and daily rituals. Carefully chosen, made to be used and loved.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/products" className="rounded-full bg-green-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-green-800">Explore the collection</Link><Link href="/categories" className="rounded-full border border-stone-300 bg-white px-6 py-3.5 text-sm font-semibold text-stone-800 hover:border-green-800">Browse categories</Link></div>
          <div className="mt-10 flex items-center gap-2 text-sm text-stone-500"><Leaf size={17} className="text-green-800" /> A conscious choice for the everyday</div>
        </div>
        <div className="relative mx-auto aspect-[1.15] w-full max-w-xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#dce9d5] via-[#f2eadc] to-[#e6d9c7] p-8 sm:p-10">
          <div className="absolute -right-10 -top-8 size-72 rounded-full border border-white/60" /><div className="absolute right-8 top-10 size-44 rounded-full border border-white/60" />
          <div className="absolute left-[18%] top-[15%] h-64 w-28 -rotate-[23deg] rounded-[100%] bg-gradient-to-br from-[#faf7f0] to-[#8c9a7a] opacity-90" /><div className="absolute left-[48%] top-[12%] h-56 w-24 rotate-[26deg] rounded-[100%] bg-gradient-to-br from-[#faf7f0] to-[#879778] opacity-90" /><div className="absolute left-[42%] top-[22%] h-52 w-3 rotate-[8deg] rounded-full bg-[#718363]" />
          <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/70 bg-white/80 p-5 shadow-lg backdrop-blur sm:bottom-8 sm:left-8 sm:right-8"><p className="text-xs font-semibold uppercase tracking-[0.17em] text-green-900/70">The Eco Market edit</p><p className="mt-2 text-xl font-semibold text-stone-900">Simple things. Better choices.</p></div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-18"><div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Shop by mood</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-stone-950">Find your kind of good</h2></div><Link href="/categories" className="hidden items-center gap-2 text-sm font-semibold text-green-900 sm:flex">All categories <ArrowRight size={16} /></Link></div>
        {categories.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{categories.slice(0, 4).map((category, index) => <Link key={category.id} href={`/categories/${category.slug}`} className={`group flex min-h-36 flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 ${["bg-[#edf2e8]", "bg-[#f3ede2]", "bg-[#e9eff0]", "bg-[#f2e9e5]"][index % 4]}`}><span className="grid size-9 place-items-center rounded-full bg-white/80 text-green-900"><Leaf size={17} /></span><span className="text-lg font-semibold text-stone-900 group-hover:text-green-900">{category.name}<ArrowRight size={16} className="ml-2 inline transition group-hover:translate-x-1" /></span></Link>)}</div> : <EmptyState text="Your product categories will appear here once they’re added in the admin dashboard." />}
      </div></section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:py-18 lg:px-8"><div className="mb-7 flex items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-800">Picked for you</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-stone-950">Featured finds</h2></div><Link href="/products" className="flex items-center gap-2 text-sm font-semibold text-green-900">Shop all <ArrowRight size={16} /></Link></div>
        {featuredProducts.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">{featuredProducts.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}</div> : <EmptyState text="Products added by your admin will show up here. Connect Turso and add a product to get started." />}
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-10 lg:px-8"><div className="flex flex-col justify-between gap-5 rounded-3xl bg-green-950 p-7 text-white sm:flex-row sm:items-center sm:p-10"><div><p className="text-sm font-semibold uppercase tracking-[0.15em] text-green-200">A considered home</p><h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Good things, made to last.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-green-100/80">Explore useful, well-made essentials for everyday life.</p></div><Link href="/products" className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white px-5 py-3 text-sm font-semibold text-green-950 hover:bg-green-50 sm:self-auto">Browse products <ArrowRight size={16} /></Link></div></section>
    </main>
  );
}

async function getProducts() {
  try { return await getActiveProducts({ limit: 8 }); } catch { return []; }
}
async function getCategories() {
  try { return await getActiveCategories(); } catch { return []; }
}
function EmptyState({ text }: { text: string }) {
  return <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 px-6 py-12 text-center text-sm text-stone-500">{text}</div>;
}
