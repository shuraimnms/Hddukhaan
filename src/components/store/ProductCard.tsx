'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { Eye, Clock } from 'lucide-react';
import type { Product } from '@/lib/types';
import { pct } from '@/lib/format';
import { firstVariant } from '@/lib/catalog';
import { useDB } from '@/store/db';
import AddButton from './AddButton';
import WishButton from './WishButton';
import QuickView from './QuickView';

export default function ProductCard({ p, compact = false }: { p: Product; compact?: boolean }) {
  const cat = useDB((s) => s.categories.find((c) => c.id === p.categoryId));
  const [vid, setVid] = useState(firstVariant(p).id);
  const [qv, setQv] = useState(false);
  const v = p.variants.find((x) => x.id === vid) ?? p.variants[0];
  const off = pct(v.mrp, v.price);
  const low = v.stock > 0 && v.stock <= 8;
  return (
    <>
      <Link href={`/p/${p.slug}`} className={`group relative flex h-full flex-col rounded-2xl border border-line bg-white p-2.5 transition duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift ${compact ? 'w-[168px] shrink-0 sm:w-[190px]' : ''}`}>
        <div className="relative aspect-square overflow-hidden rounded-xl" style={{ background: cat?.bg ?? '#F3F6F4' }}>
          <Image src={p.images[0]} alt={p.name} fill sizes="(max-width:640px) 45vw, 220px" className={`object-contain p-3 transition duration-500 group-hover:scale-105 ${v.stock <= 0 ? 'opacity-50 grayscale' : ''}`} />
          {off > 0 && <span className="absolute left-0 top-2.5 rounded-r-lg bg-brand-600 px-2 py-0.5 text-[11px] font-extrabold text-white shadow">{off}% OFF</span>}
          <WishButton id={p.id} className="absolute right-2 top-2" />
          <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQv(true); }} className="absolute bottom-2 left-1/2 hidden -translate-x-1/2 translate-y-2 items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink opacity-0 shadow transition group-hover:translate-y-0 group-hover:opacity-100 md:flex">
            <Eye size={13} /> Quick view
          </button>
          {p.tags.includes('organic') && <span className="badge absolute bottom-2 left-2 bg-lime-100 text-lime-800 md:group-hover:opacity-0">Organic</span>}
        </div>
        <div className="mt-2 flex items-center gap-1 text-[10.5px] font-semibold text-ink-3"><Clock size={11} className="text-brand-600" /> 20 MINS</div>
        <div className="mt-0.5 line-clamp-2 min-h-[38px] text-[13.5px] font-semibold leading-snug text-ink">{p.name}</div>
        <div className="mt-0.5 text-[11.5px] text-ink-3">{p.brand}</div>
        {p.variants.length > 1 ? (
          <select value={vid} onClick={(e) => { e.preventDefault(); e.stopPropagation(); }} onChange={(e) => setVid(e.target.value)} className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-2 py-1 text-xs font-medium text-ink-2">
            {p.variants.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select>
        ) : <div className="mt-1.5 py-1 text-xs font-medium text-ink-2">{v.label}</div>}
        {low && <div className="mt-1 text-[11px] font-semibold text-orange-600">Only {v.stock} left</div>}
        <div className="mt-auto flex items-end justify-between gap-1 pt-2">
          <div className="leading-tight">
            <div className="font-display text-[15px] font-extrabold">₹{v.price}</div>
            {v.mrp > v.price && <div className="text-[11px] text-ink-4 line-through">₹{v.mrp}</div>}
          </div>
          <AddButton product={p} variantId={v.id} />
        </div>
      </Link>
      <QuickView p={p} open={qv} onClose={() => setQv(false)} />
    </>
  );
}
