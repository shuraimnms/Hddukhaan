'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { ChevronRight, MapPin, Share2, ShieldCheck, Truck, RotateCcw, Zap, CheckCircle2, Star } from 'lucide-react';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
import { firstVariant } from '@/lib/catalog';
import { findZone } from '@/lib/pricing';
import { pct } from '@/lib/format';
import { Empty, Price, Stars } from '@/components/ui/misc';
import AddButton from '@/components/store/AddButton';
import WishButton from '@/components/store/WishButton';
import Rail from '@/components/store/Rail';

const REVIEWS = [
  { n: 'Anjali M.', r: 5, t: 'Great quality and fresh. Exactly as described.', d: '2 weeks ago' },
  { n: 'Vikram P.', r: 4, t: 'Good value for money. Delivery was quick.', d: '1 month ago' },
  { n: 'Sana Q.', r: 5, t: 'Ordering again. Packaging was neat and clean.', d: '1 month ago' },
];
export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const products = useDB((s) => s.products);
  const p = products.find((x) => x.slug === slug && x.active);
  const cat = useDB((s) => s.categories.find((c) => c.id === p?.categoryId));
  const zones = useDB((s) => s.zones);
  const viewed = useShop((s) => s.viewed);
  const hydrated = useShop((s) => s.hydrated);
  const recent = useShop((s) => s.recent);
  const storePin = useShop((s) => s.pincode);
  const [vid, setVid] = useState<string>('');
  const [img, setImg] = useState(0);
  const [pin, setPin] = useState('');
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [tab, setTab] = useState<'desc' | 'info'>('desc');
  useEffect(() => { if (p && hydrated) viewed(p.id); }, [p, hydrated, viewed]);
  useEffect(() => { if (p) { setVid(firstVariant(p).id); setImg(0); } }, [p?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (hydrated) setPin(storePin); }, [hydrated, storePin]);
  const related = useMemo(() => (p ? products.filter((x) => x.active && x.categoryId === p.categoryId && x.id !== p.id).sort((a, b) => b.popularity - a.popularity).slice(0, 12) : []), [p, products]);
  const together = useMemo(() => (p ? products.filter((x) => x.active && x.categoryId !== p.categoryId && x.tags.includes('daily')).slice(0, 12) : []), [p, products]);
  if (!p) return <div className="container-x py-10"><Empty title="Product not found" text="This product may be unavailable right now." cta="Continue shopping" href="/" /></div>;
  const v = p.variants.find((x) => x.id === vid) ?? firstVariant(p);
  const off = pct(v.mrp, v.price);
  const zone = findZone(zones, pin);
  const recentP = recent.filter((id) => id !== p.id).map((id) => products.find((x) => x.id === id)).filter((x): x is NonNullable<typeof x> => !!x);
  const share = async () => { const url = window.location.href; try { if (navigator.share) await navigator.share({ title: p.name, url }); else { await navigator.clipboard.writeText(url); toast.success('Link copied'); } } catch { /* cancelled */ } };
  return (
    <div className="pb-8">
      <div className="container-x py-5">
        <div className="mb-4 flex flex-wrap items-center gap-1 text-xs text-ink-3"><Link href="/" className="hover:text-ink">Home</Link><ChevronRight size={12} />{cat && <><Link href={`/c/${cat.slug}`} className="hover:text-ink">{cat.name}</Link><ChevronRight size={12} /></>}<span className="line-clamp-1 text-ink">{p.name}</span></div>
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr]">
          <div className="lg:sticky lg:top-[150px] lg:self-start">
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <div className="no-scrollbar flex gap-2 overflow-x-auto sm:flex-col">
                {p.images.map((s, i) => <button key={s} onClick={() => setImg(i)} className={`relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-2xl border-2 transition ${i === img ? 'border-brand-600' : 'border-transparent hover:border-line'}`} style={{ background: cat?.bg }}><Image src={s} alt={`${p.name} view ${i + 1}`} fill sizes="72px" className="object-contain p-2" /></button>)}
              </div>
              <div className="relative aspect-square flex-1 cursor-zoom-in overflow-hidden rounded-3xl" style={{ background: cat?.bg }}
                onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }} onMouseLeave={() => setZoom(null)}>
                <motion.div key={img} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="absolute inset-0 transition-transform duration-200" style={zoom ? { transform: 'scale(1.6)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}>
                  <Image src={p.images[img]} alt={p.name} fill priority sizes="(max-width:1024px) 90vw, 560px" className="object-contain p-10" />
                </motion.div>
                {off > 0 && <span className="absolute left-4 top-4 rounded-xl bg-brand-600 px-2.5 py-1 text-sm font-extrabold text-white shadow">{off}% OFF</span>}
                <div className="absolute right-4 top-4 flex flex-col gap-2"><WishButton id={p.id} className="h-10 w-10" /><button onClick={share} aria-label="Share" className="grid h-10 w-10 place-items-center rounded-full bg-white/90 shadow-sm"><Share2 size={16} /></button></div>
              </div>
            </div>
          </div>
          <div>
            <Link href={`/search?brand=${encodeURIComponent(p.brand)}`} className="text-sm font-semibold text-brand-700 hover:underline">{p.brand}</Link>
            <h1 className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">{p.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-3"><Stars value={p.rating} count={p.ratingCount} />{p.tags.includes('bestseller') && <span className="badge bg-amber-100 text-amber-800">Bestseller</span>}{p.tags.includes('organic') && <span className="badge bg-lime-100 text-lime-800">Organic</span>}</div>
            <div className="mt-5 text-xs font-semibold uppercase tracking-wide text-ink-3">Select unit</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {p.variants.map((x) => (
                <button key={x.id} onClick={() => setVid(x.id)} className={`relative min-w-[110px] rounded-2xl border-2 px-4 py-2.5 text-left transition ${x.id === v.id ? 'border-brand-600 bg-brand-50' : 'border-line bg-white hover:border-brand-300'}`}>
                  {pct(x.mrp, x.price) > 0 && <span className="absolute -top-2 right-2 rounded-md bg-brand-600 px-1.5 text-[10px] font-bold text-white">{pct(x.mrp, x.price)}% off</span>}
                  <div className="text-sm font-semibold">{x.label}</div><div className="text-sm"><b>₹{x.price}</b> {x.mrp > x.price && <span className="text-xs text-ink-4 line-through">₹{x.mrp}</span>}</div>
                  {x.stock <= 0 && <div className="text-[11px] font-semibold text-red-600">Out of stock</div>}
                </button>
              ))}
            </div>
            <div className="mt-5 flex items-end gap-3"><Price price={v.price} mrp={v.mrp} big />{off > 0 && <span className="mb-1 text-sm font-semibold text-brand-700">Save ₹{v.mrp - v.price}</span>}</div>
            <div className="text-xs text-ink-3">MRP inclusive of all taxes (GST {p.gst}%)</div>
            <div className="mt-2 text-sm">{v.stock <= 0 ? <span className="font-semibold text-red-600">Currently out of stock</span> : v.stock <= 8 ? <span className="font-semibold text-orange-600">Hurry, only {v.stock} left in stock</span> : <span className="flex items-center gap-1 font-medium text-brand-700"><CheckCircle2 size={15} />In stock</span>}</div>
            <div className="mt-5 flex flex-wrap items-center gap-3"><AddButton product={p} variantId={v.id} size="lg" /><WishButton id={p.id} className="h-12 w-12 border border-line" /></div>
            <div className="card mt-6 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold"><MapPin size={16} className="text-brand-600" />Check delivery</div>
              <div className="mt-2 flex gap-2"><input inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} className="input" placeholder="Enter pincode" /></div>
              <div className="mt-2 text-sm">{pin.length < 6 ? <span className="text-ink-3">Enter a 6-digit pincode</span> : zone ? <span className="text-brand-700">Delivers to {zone.name} in ~{zone.etaMins} mins{zone.expressAvailable && <span className="ml-1 inline-flex items-center font-semibold text-amber-700"><Zap size={13} />Express</span>} · Free above ₹{zone.freeAbove}</span> : <span className="text-red-600">Not serviceable yet. Try 560038, 560034 or 570001.</span>}</div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
              {[{ i: Truck, t: 'Fast delivery' }, { i: ShieldCheck, t: 'Quality assured' }, { i: RotateCcw, t: 'Easy returns' }].map(({ i: I, t }) => <div key={t} className="rounded-2xl bg-white p-3 ring-1 ring-line"><I size={20} className="mx-auto mb-1 text-brand-600" />{t}</div>)}
            </div>
            <div className="mt-6">
              <div className="flex gap-6 border-b border-line text-sm font-semibold">{(['desc', 'info'] as const).map((k) => <button key={k} onClick={() => setTab(k)} className={`-mb-px border-b-2 pb-2 ${tab === k ? 'border-brand-600 text-ink' : 'border-transparent text-ink-3'}`}>{k === 'desc' ? 'Description' : 'Product information'}</button>)}</div>
              {tab === 'desc' ? (
                <div className="py-4 text-sm leading-relaxed text-ink-2"><p>{p.description}</p><ul className="mt-3 space-y-1.5">{p.highlights.map((h) => <li key={h} className="flex items-start gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-brand-600" />{h}</li>)}</ul></div>
              ) : (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 text-sm">{[['Brand', p.brand], ['Category', cat?.name ?? ''], ['Unit', v.label], ['SKU', v.sku], ['GST', `${p.gst}%`], ['Country of origin', 'India'], ['Seller', 'HD Dukaan Retail (demo)'], ['Customer care', '1800 200 4000 (demo)']].map(([k, val]) => <div key={k}><dt className="text-xs text-ink-3">{k}</dt><dd className="font-medium">{val}</dd></div>)}</dl>
              )}
            </div>
          </div>
        </div>
        <section className="card mt-10 grid gap-6 p-6 md:grid-cols-[240px_1fr]">
          <div>
            <h2 className="text-lg font-bold">Ratings & reviews</h2>
            <div className="mt-2 flex items-end gap-2"><span className="font-display text-5xl font-extrabold">{p.rating.toFixed(1)}</span><Star className="mb-2 text-gold" fill="currentColor" /></div>
            <div className="text-xs text-ink-3">{p.ratingCount.toLocaleString('en-IN')} ratings</div>
            <div className="mt-3 space-y-1">{[5, 4, 3, 2, 1].map((s) => { const w = s === 5 ? 62 : s === 4 ? 24 : s === 3 ? 9 : s === 2 ? 3 : 2; return <div key={s} className="flex items-center gap-2 text-xs"><span className="w-3">{s}</span><div className="h-1.5 flex-1 rounded-full bg-canvas"><div className="h-full rounded-full bg-brand-500" style={{ width: `${w}%` }} /></div><span className="w-8 text-right text-ink-3">{w}%</span></div>; })}</div>
          </div>
          <div className="space-y-4">
            <div className="text-xs text-ink-3">Sample reviews shown for this demo</div>
            {REVIEWS.map((r) => <div key={r.n} className="border-b border-line pb-4 last:border-0"><div className="flex items-center gap-2"><Stars value={r.r} small /><span className="text-sm font-semibold">{r.n}</span><span className="text-xs text-ink-3">· {r.d}</span></div><p className="mt-1 text-sm text-ink-2">{r.t}</p></div>)}
          </div>
        </section>
      </div>
      <Rail title="Similar products" products={related} href={cat ? `/c/${cat.slug}` : undefined} />
      <Rail title="Frequently bought together" products={together} />
      {recentP.length > 0 && <Rail title="Recently viewed" products={recentP} />}
    </div>
  );
}
