'use client';
import { useMemo } from 'react';
import { useDB } from '@/store/db';
import { pct } from '@/lib/format';
import Listing from '@/components/store/Listing';
import Countdown from '@/components/store/Countdown';
export default function Deals() {
  const products = useDB((s) => s.products);
  const coupons = useDB((s) => s.coupons).filter((c) => c.active);
  const list = useMemo(() => products.filter((p) => p.active && Math.max(...p.variants.map((v) => pct(v.mrp, v.price))) >= 15), [products]);
  return (
    <div className="container-x py-6">
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-rose-500 to-pink-600 p-6 text-white sm:p-10">
        <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-yellow-300/30 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div><div className="text-sm font-semibold uppercase tracking-widest text-white/80">Today only</div><h1 className="text-3xl font-extrabold sm:text-4xl">Deals of the day</h1><p className="mt-1 text-white/85">{list.length} products at 15% or more off MRP</p></div>
          <div className="rounded-2xl bg-white/95 p-3"><div className="mb-1 text-[11px] font-semibold uppercase text-ink-3">Ends in</div><Countdown /></div>
        </div>
        <div className="relative mt-5 flex flex-wrap gap-2">{coupons.map((c) => <span key={c.id} className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold backdrop-blur">{c.code}: {c.description}</span>)}</div>
      </div>
      <Listing products={list} initialSort="discount" />
    </div>
  );
}
