'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowRight, Trash2, Truck } from 'lucide-react';
import { useShop } from '@/store/shop';
import { useTotals, useMe } from '@/store/hooks';
import { useDB } from '@/store/db';
import { lineInfo } from '@/lib/pricing';
import { inr } from '@/lib/format';
import { Empty, SkeletonGrid } from '@/components/ui/misc';
import AddButton from '@/components/store/AddButton';
import { Bill, CouponBox } from '@/components/store/Summary';
import Rail from '@/components/store/Rail';
export default function CartPage() {
  const hydrated = useShop((s) => s.hydrated);
  const setQty = useShop((s) => s.setQty);
  const clear = useShop((s) => s.clearCart);
  const setLocOpen = useShop((s) => s.setLocOpen);
  const area = useShop((s) => s.area);
  const me = useMe();
  const router = useRouter();
  const t = useTotals();
  const products = useDB((s) => s.products);
  const addons = products.filter((p) => p.active && p.tags.includes('daily') && !t.lines.some((l) => l.product.id === p.id)).slice(0, 12);
  if (!hydrated) return <div className="container-x py-8"><SkeletonGrid n={5} /></div>;
  if (!t.lines.length) return <div className="container-x py-6"><div className="card"><Empty title="Your cart is empty" text="Looks like you haven't added anything yet. Explore fresh deals and daily essentials." cta="Start shopping" href="/" /></div><Rail title="Popular right now" products={addons} /></div>;
  const outOfStock = t.lines.some((l) => lineInfo(l).v.stock < l.qty);
  return (
    <div className="container-x py-6">
      <div className="mb-5 flex items-center justify-between"><h1 className="text-2xl font-extrabold">My cart <span className="text-base font-medium text-ink-3">({t.lines.reduce((a, l) => a + l.qty, 0)} items)</span></h1><button onClick={() => clear()} className="text-sm font-semibold text-red-600">Clear cart</button></div>
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <div className="card flex items-center justify-between gap-3 p-4 text-sm"><div className="flex items-center gap-2"><Truck size={18} className="text-brand-600" /><span>Delivering to <b>{area}</b>{t.zone ? <> · ~{t.zone.etaMins} mins</> : <span className="text-red-600"> · Not serviceable</span>}</span></div><button onClick={() => setLocOpen(true)} className="font-semibold text-brand-700">Change</button></div>
          <div className="card divide-y divide-line">
            {t.lines.map((l) => { const { v } = lineInfo(l); return (
              <div key={l.variantId} className="flex gap-4 p-4">
                <Link href={`/p/${l.product.slug}`} className="relative h-20 w-20 shrink-0 rounded-2xl bg-canvas"><Image src={l.product.images[0]} alt="" fill sizes="80px" className="object-contain p-2" /></Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/p/${l.product.slug}`} className="line-clamp-2 font-semibold hover:text-brand-700">{l.product.name}</Link>
                  <div className="text-xs text-ink-3">{l.product.brand} · {v.label}</div>
                  {v.stock < l.qty && <div className="mt-1 text-xs font-semibold text-red-600">{v.stock === 0 ? 'Out of stock. Please remove.' : `Only ${v.stock} available`}</div>}
                  <div className="mt-2 flex items-center justify-between gap-3"><div><span className="font-bold">{inr(v.price * l.qty)}</span> {v.mrp > v.price && <span className="text-xs text-ink-4 line-through">{inr(v.mrp * l.qty)}</span>}</div><AddButton product={l.product} variantId={v.id} /></div>
                </div>
                <button onClick={() => setQty(l.product.id, v.id, 0)} className="self-start p-1 text-ink-4 hover:text-red-600" aria-label="Remove item"><Trash2 size={16} /></button>
              </div>); })}
          </div>
        </div>
        <div className="space-y-4 lg:sticky lg:top-[150px] lg:self-start">
          <CouponBox t={t} />
          <Bill t={t} />
          <button disabled={outOfStock || !t.zone} onClick={() => router.push(me ? '/checkout' : '/login?next=/checkout')} className="btn-primary h-14 w-full justify-between px-5 text-base">
            <span className="text-left leading-tight"><span className="block">{inr(t.total)}</span><span className="block text-[11px] font-medium opacity-80">TOTAL</span></span>
            <span className="flex items-center gap-2">{me ? 'Proceed to checkout' : 'Login to checkout'}<ArrowRight size={18} /></span>
          </button>
          {!t.zone && <p className="text-center text-xs text-red-600">Choose a serviceable delivery location to continue.</p>}
        </div>
      </div>
      <Rail title="Did you forget?" subtitle="Quick add-ons for your order" products={addons} />
    </div>
  );
}
