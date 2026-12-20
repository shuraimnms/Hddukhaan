'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '@/lib/types';
import ProductCard from './ProductCard';
export default function Rail({ title, subtitle, products, href, icon }: { title: string; subtitle?: string; products: Product[]; href?: string; icon?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  if (!products.length) return null;
  const go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <section className="container-x mt-10">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {icon && <img src={icon} alt="" className="h-10 w-10" />}
          <div><h2 className="section-title">{title}</h2>{subtitle && <p className="text-sm text-ink-3">{subtitle}</p>}</div>
        </div>
        <div className="flex items-center gap-2">
          {href && <Link href={href} className="text-sm font-semibold text-brand-700 hover:underline">See all</Link>}
          <button onClick={() => go(-1)} aria-label="Scroll left" className="hidden h-9 w-9 place-items-center rounded-full border border-line bg-white hover:border-brand-500 md:grid"><ChevronLeft size={18} /></button>
          <button onClick={() => go(1)} aria-label="Scroll right" className="hidden h-9 w-9 place-items-center rounded-full border border-line bg-white hover:border-brand-500 md:grid"><ChevronRight size={18} /></button>
        </div>
      </div>
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {products.map((p) => <div key={p.id} className="snap-start"><ProductCard p={p} compact /></div>)}
      </div>
    </section>
  );
}
