'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useMemo } from 'react';
import { toast } from 'sonner';
import { BadgePercent, Clock3, ShieldCheck, Truck, RotateCcw, Copy, Quote, Star } from 'lucide-react';
import Hero, { THEMES } from '@/components/store/Hero';
import Rail from '@/components/store/Rail';
import ProductCard from '@/components/store/ProductCard';
import Countdown from '@/components/store/Countdown';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
import { BRANDS } from '@/lib/catalog';
import { useProductMap } from '@/store/hooks';
import { pct } from '@/lib/format';

const TESTIMONIALS = [
  { name: 'Lakshmi S.', area: 'Indiranagar', text: 'Vegetables are genuinely fresh and the delivery boy is always polite. My go-to for the weekly stock-up.', rating: 5 },
  { name: 'Faisal A.', area: 'Koramangala', text: 'Ordered milk and bread at 7 AM and it arrived in 18 minutes. The app is super smooth to use.', rating: 5 },
  { name: 'Priya N.', area: 'HSR Layout', text: 'Love the monthly deals on rice and oil. Saved more than 600 rupees on my last order.', rating: 4 },
  { name: 'Rahul K.', area: 'Jayanagar', text: 'Clean packaging and easy returns. Customer support solved my issue within minutes.', rating: 5 },
];
export default function Home() {
  const products = useDB((s) => s.products).filter((p) => p.active);
  const cats = useDB((s) => s.categories).filter((c) => c.active).sort((a, b) => a.sort - b.sort);
  const promos = useDB((s) => s.banners).filter((b) => b.active && b.placement === 'promo').sort((a, b) => a.sort - b.sort);
  const coupons = useDB((s) => s.coupons).filter((c) => c.active);
  const hydrated = useShop((s) => s.hydrated);
  const recentRaw = useShop((s) => s.recent);
  const recent = useMemo(() => (hydrated ? recentRaw : []), [hydrated, recentRaw]);
  const map = useProductMap();
  const sets = useMemo(() => {
    const by = (t: string) => products.filter((p) => p.tags.includes(t));
    const byPop = [...products].sort((a, b) => b.popularity - a.popularity);
    const recentCats = new Set(recent.map((id) => map.get(id)?.categoryId).filter(Boolean));
    const rec = byPop.filter((p) => (recentCats.size ? recentCats.has(p.categoryId) : p.featured) && !recent.includes(p.id)).slice(0, 14);
    return {
      best: byPop.filter((p) => p.tags.includes('bestseller')).slice(0, 14),
      flash: by('flash').sort((a, b) => pct(b.variants[0].mrp, b.variants[0].price) - pct(a.variants[0].mrp, a.variants[0].price)),
      daily: by('daily').slice(0, 14),
      fresh: products.filter((p) => p.categoryId === 'c01').slice(0, 14),
      trending: by('trending').slice(0, 14),
      newest: [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 14),
      rec: rec.length >= 6 ? rec : byPop.slice(14, 28),
    };
  }, [products, recent, map]);
  const recentProducts = recent.map((id) => map.get(id)).filter((p): p is NonNullable<typeof p> => !!p);
  return (
    <div className="pb-6">
      <Hero />
      {/* trust strip */}
      <section className="container-x mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[{ i: Clock3, t: 'Delivery in 20 mins', s: 'Express on select pincodes' }, { i: BadgePercent, t: 'Best prices & offers', s: 'Up to 40% below MRP' }, { i: ShieldCheck, t: 'Quality checked', s: 'Fresh or free replacement' }, { i: RotateCcw, t: 'Easy returns', s: 'No questions asked*' }].map(({ i: I, t, s }) => (
          <div key={t} className="card flex items-center gap-3 p-3.5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><I size={20} /></span><span className="leading-tight"><span className="block text-[13px] font-bold">{t}</span><span className="text-xs text-ink-3">{s}</span></span></div>
        ))}
      </section>
      {/* categories */}
      <section className="container-x mt-10">
        <div className="mb-4 flex items-end justify-between"><div><h2 className="section-title">Shop by category</h2><p className="text-sm text-ink-3">24 departments, one store</p></div><Link href="/categories" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link></div>
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 lg:grid-cols-8">
          {cats.map((c) => (
            <Link key={c.id} href={`/c/${c.slug}`} className="group flex flex-col items-center rounded-2xl p-1.5 text-center transition hover:-translate-y-0.5">
              <span className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-2xl transition group-hover:shadow-card" style={{ background: c.bg }}>
                <Image src={c.image} alt="" width={96} height={96} className="h-[62%] w-[62%] object-contain transition duration-500 group-hover:scale-110" />
              </span>
              <span className="mt-1.5 line-clamp-2 text-[11.5px] font-semibold leading-tight text-ink-2 sm:text-xs">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>
      {/* promo cards */}
      <section className="container-x mt-8 grid gap-3 md:grid-cols-3">
        {promos.map((b) => { const th = THEMES[b.theme] ?? THEMES.green; return (
          <Link key={b.id} href={b.href} className="group relative flex h-40 overflow-hidden rounded-3xl p-5 shadow-card transition hover:shadow-lift" style={{ background: th.bg }}>
            <div className="relative z-10 max-w-[62%]"><div className={`text-xl font-extrabold leading-tight ${th.text}`}>{b.title}</div><div className={`mt-1 text-xs ${th.sub}`}>{b.subtitle}</div><span className={`btn mt-3 px-3 py-1.5 text-xs ${th.btn}`}>{b.cta}</span></div>
            <Image src={b.images[0]} alt="" width={150} height={150} className="absolute -bottom-3 -right-2 h-36 w-36 object-contain drop-shadow-xl transition duration-500 group-hover:-rotate-6 group-hover:scale-110" />
          </Link>); })}
      </section>
      {/* flash deals */}
      {sets.flash.length > 0 && (
        <section className="container-x mt-10">
          <div className="rounded-[28px] bg-gradient-to-br from-orange-50 via-amber-50 to-white p-4 ring-1 ring-orange-100 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/img/ui-bolt.webp" alt="" className="h-11 w-11" /><div><h2 className="section-title">Flash deals</h2><p className="text-sm text-ink-3">Lightning prices, ending tonight</p></div></div>
              <div className="flex items-center gap-3"><span className="text-xs font-semibold uppercase tracking-wide text-ink-3">Ends in</span><Countdown /></div>
            </div>
            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">{sets.flash.map((p) => <ProductCard key={p.id} p={p} compact />)}</div>
          </div>
        </section>
      )}
      <Rail title="Best sellers" subtitle="Most loved by HD Dukaan shoppers" products={sets.best} href="/search?tag=bestseller" icon="/img/ui-fire.webp" />
      <Rail title="Daily essentials" subtitle="Everything you run out of, restocked fast" products={sets.daily} href="/search?tag=daily" icon="/img/ui-basket.webp" />
      <Rail title="Fresh fruits & vegetables" subtitle="Picked this morning, at your door in minutes" products={sets.fresh} href="/c/fruits-vegetables" icon="/img/c/fruits-vegetables.webp" />
      {/* brands */}
      <section className="container-x mt-10">
        <div className="mb-4 flex items-end justify-between"><div><h2 className="section-title">Popular brands</h2><p className="text-sm text-ink-3">Trusted names, best prices</p></div><Link href="/brands" className="text-sm font-semibold text-brand-700 hover:underline">All brands</Link></div>
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {BRANDS.slice(0, 16).map((b) => (
            <Link key={b.slug} href={`/search?brand=${encodeURIComponent(b.name)}`} className="card flex w-36 shrink-0 flex-col items-center p-3 text-center transition hover:-translate-y-0.5 hover:shadow-lift">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-canvas"><Image src={b.image} alt="" width={44} height={44} className="object-contain" /></span>
              <span className="mt-2 truncate text-sm font-bold">{b.name}</span><span className="text-[11px] text-ink-3">{b.count} products</span>
            </Link>
          ))}
        </div>
      </section>
      <Rail title={recent.length ? 'Recommended for you' : 'Handpicked for you'} subtitle={recent.length ? 'Based on what you viewed' : 'Our team\u2019s favourites this week'} products={sets.rec} icon="/img/ui-star.webp" />
      <Rail title="Trending now" subtitle="What your neighbourhood is buying" products={sets.trending} href="/search?tag=trending" icon="/img/ui-party.webp" />
      <Rail title="New arrivals" products={sets.newest} href="/search?sort=newest" icon="/img/ui-gift.webp" />
      {recentProducts.length > 0 && <Rail title="Recently viewed" products={recentProducts} />}
      {/* offers */}
      <section className="container-x mt-10">
        <h2 className="section-title mb-4">Special offers</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {coupons.map((c) => (
            <div key={c.id} className="relative overflow-hidden rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50/60 p-4">
              <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-canvas" /><div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-canvas" />
              <div className="font-display text-lg font-extrabold text-brand-800">{c.type === 'percent' ? `${c.value}% OFF` : c.type === 'flat' ? `₹${c.value} OFF` : 'FREE DELIVERY'}</div>
              <div className="mt-1 text-xs text-ink-2">{c.description}</div>
              <button onClick={() => { navigator.clipboard?.writeText(c.code).catch(() => {}); useShop.getState().setCoupon(c.code); toast.success(`${c.code} applied to your cart`); }} className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-ink shadow-sm"><Copy size={13} />{c.code}</button>
            </div>
          ))}
        </div>
      </section>
      {/* testimonials */}
      <section className="container-x mt-12">
        <div className="mb-5 text-center"><h2 className="section-title">Loved by 50,000+ families</h2><p className="text-sm text-ink-3">Sample reviews shown for this demo</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="card p-5">
              <Quote className="text-brand-200" size={28} />
              <blockquote className="mt-2 text-sm text-ink-2">{t.text}</blockquote>
              <div className="mt-3 flex gap-0.5 text-gold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill={i < t.rating ? 'currentColor' : 'none'} />)}</div>
              <figcaption className="mt-2 text-sm font-bold">{t.name} <span className="font-normal text-ink-3">· {t.area}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>
      {/* app band */}
      <section className="container-x mt-12">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-700 to-brand-900 p-6 text-white sm:p-10">
          <div className="absolute -right-10 -top-10 h-60 w-60 rounded-full bg-[#C8F169]/20 blur-3xl" />
          <div className="relative grid items-center gap-6 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="text-2xl font-extrabold sm:text-3xl">Groceries in minutes. Savings every day.</h2>
              <p className="mt-2 max-w-lg text-white/75">Free delivery above ₹299, express delivery in 20 minutes and real-time order status. Add HD Dukaan to your phone&apos;s home screen for an app-like experience.</p>
              <div className="mt-5 flex flex-wrap gap-3 text-sm"><span className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2"><Truck size={16} />Express delivery</span><span className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2"><ShieldCheck size={16} />Secure checkout</span><span className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2"><RotateCcw size={16} />Easy returns</span></div>
            </div>
            <div className="relative hidden h-48 md:block">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/img/ui-scooter.webp" alt="" className="absolute right-6 top-0 h-48 w-48 drop-shadow-2xl" /></div>
          </div>
        </div>
      </section>
    </div>
  );
}
