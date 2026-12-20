'use client';
import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Product } from '@/lib/types';
import { minPrice, totalStock } from '@/lib/catalog';
import { pct } from '@/lib/format';
import { useShop } from '@/store/shop';
import ProductCard from './ProductCard';
import Modal from '@/components/ui/Modal';
import { Empty, SkeletonGrid } from '@/components/ui/misc';

const SORTS = [
  { k: 'popular', l: 'Popularity' }, { k: 'price_asc', l: 'Price: Low to High' }, { k: 'price_desc', l: 'Price: High to Low' },
  { k: 'newest', l: 'Newest first' }, { k: 'discount', l: 'Biggest discount' }, { k: 'rating', l: 'Top rated' },
];
const PRICES = [{ k: 'u100', l: 'Under ₹100', f: (n: number) => n < 100 }, { k: '100-300', l: '₹100 - ₹300', f: (n: number) => n >= 100 && n <= 300 }, { k: '300-1000', l: '₹300 - ₹1,000', f: (n: number) => n > 300 && n <= 1000 }, { k: 'o1000', l: 'Above ₹1,000', f: (n: number) => n > 1000 }];
type F = { brands: string[]; prices: string[]; rating: number; discount: number; inStock: boolean };
const empty: F = { brands: [], prices: [], rating: 0, discount: 0, inStock: false };

export default function Listing({ products, initialSort = 'popular', initialBrand, extraHead }: { products: Product[]; initialSort?: string; initialBrand?: string; extraHead?: React.ReactNode }) {
  const hydrated = useShop((s) => s.hydrated);
  const [sort, setSort] = useState(initialSort);
  const [f, setF] = useState<F>({ ...empty, brands: initialBrand ? [initialBrand] : [] });
  const [mobile, setMobile] = useState(false);
  const [show, setShow] = useState(30);
  useEffect(() => { setF({ ...empty, brands: initialBrand ? [initialBrand] : [] }); setSort(initialSort); setShow(30); }, [initialBrand, initialSort, products.length]);
  const brands = useMemo(() => [...new Set(products.map((p) => p.brand))].sort(), [products]);
  const list = useMemo(() => {
    let r = products.filter((p) => {
      const v = p.variants[0]; const mp = minPrice(p);
      if (f.brands.length && !f.brands.includes(p.brand)) return false;
      if (f.prices.length && !f.prices.some((k) => PRICES.find((x) => x.k === k)!.f(mp))) return false;
      if (f.rating && p.rating < f.rating) return false;
      if (f.discount && Math.max(...p.variants.map((x) => pct(x.mrp, x.price))) < f.discount) return false;
      if (f.inStock && totalStock(p) <= 0) return false;
      return !!v;
    });
    const disc = (p: Product) => Math.max(...p.variants.map((x) => pct(x.mrp, x.price)));
    r = [...r].sort((a, b) => sort === 'price_asc' ? minPrice(a) - minPrice(b) : sort === 'price_desc' ? minPrice(b) - minPrice(a) : sort === 'newest' ? b.createdAt.localeCompare(a.createdAt) : sort === 'discount' ? disc(b) - disc(a) : sort === 'rating' ? b.rating - a.rating : b.popularity - a.popularity);
    return r;
  }, [products, f, sort]);
  const active = f.brands.length + f.prices.length + (f.rating ? 1 : 0) + (f.discount ? 1 : 0) + (f.inStock ? 1 : 0);
  const toggle = (k: 'brands' | 'prices', v: string) => setF((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));
  const Filters = (
    <div className="space-y-6 text-sm">
      <div>
        <div className="label">Price</div>
        <div className="space-y-2">{PRICES.map((p) => <label key={p.k} className="flex cursor-pointer items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={f.prices.includes(p.k)} onChange={() => toggle('prices', p.k)} />{p.l}</label>)}</div>
      </div>
      <div>
        <div className="label">Customer rating</div>
        <div className="flex flex-wrap gap-2">{[4.5, 4, 3.5].map((r) => <button key={r} onClick={() => setF((s) => ({ ...s, rating: s.rating === r ? 0 : r }))} className={`chip ${f.rating === r ? 'chip-active' : ''}`}>{r}★ & above</button>)}</div>
      </div>
      <div>
        <div className="label">Discount</div>
        <div className="flex flex-wrap gap-2">{[10, 20, 30].map((d) => <button key={d} onClick={() => setF((s) => ({ ...s, discount: s.discount === d ? 0 : d }))} className={`chip ${f.discount === d ? 'chip-active' : ''}`}>{d}% or more</button>)}</div>
      </div>
      <label className="flex cursor-pointer items-center gap-2 font-medium"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={f.inStock} onChange={(e) => setF((s) => ({ ...s, inStock: e.target.checked }))} />Show in-stock only</label>
      {brands.length > 1 && (
        <div>
          <div className="label">Brand</div>
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">{brands.map((b) => <label key={b} className="flex cursor-pointer items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={f.brands.includes(b)} onChange={() => toggle('brands', b)} />{b}</label>)}</div>
        </div>
      )}
    </div>
  );
  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <aside className="hidden lg:block"><div className="card sticky top-[150px] p-5"><div className="mb-4 flex items-center justify-between"><h3 className="font-bold">Filters</h3>{active > 0 && <button onClick={() => setF(empty)} className="text-xs font-semibold text-brand-700">Clear all</button>}</div>{Filters}</div></aside>
      <div>
        {extraHead}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-ink-3"><span className="font-semibold text-ink">{list.length}</span> products</div>
          <div className="flex items-center gap-2">
            <button onClick={() => setMobile(true)} className="btn-outline py-2 lg:hidden"><SlidersHorizontal size={16} />Filters{active > 0 && <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-[11px] text-white">{active}</span>}</button>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input w-auto py-2 pr-8 font-medium" aria-label="Sort products">{SORTS.map((s) => <option key={s.k} value={s.k}>Sort: {s.l}</option>)}</select>
          </div>
        </div>
        {active > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {f.brands.map((b) => <button key={b} onClick={() => toggle('brands', b)} className="chip chip-active">{b}<X size={12} /></button>)}
            {f.prices.map((p) => <button key={p} onClick={() => toggle('prices', p)} className="chip chip-active">{PRICES.find((x) => x.k === p)?.l}<X size={12} /></button>)}
            {f.rating > 0 && <button onClick={() => setF((s) => ({ ...s, rating: 0 }))} className="chip chip-active">{f.rating}★+<X size={12} /></button>}
            {f.discount > 0 && <button onClick={() => setF((s) => ({ ...s, discount: 0 }))} className="chip chip-active">{f.discount}%+ off<X size={12} /></button>}
            {f.inStock && <button onClick={() => setF((s) => ({ ...s, inStock: false }))} className="chip chip-active">In stock<X size={12} /></button>}
          </div>
        )}
        {!hydrated ? <SkeletonGrid n={10} /> : list.length === 0 ? (
          <div className="card"><Empty title="No products match these filters" text="Try removing a filter or searching for something else." /><div className="-mt-10 pb-10 text-center"><button onClick={() => setF(empty)} className="btn-primary">Clear filters</button></div></div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 xl:grid-cols-5">{list.slice(0, show).map((p) => <ProductCard key={p.id} p={p} />)}</div>
            {show < list.length && <div className="mt-6 text-center"><button onClick={() => setShow((s) => s + 30)} className="btn-outline px-8">Load more ({list.length - show} more)</button></div>}
          </>
        )}
      </div>
      <Modal open={mobile} onClose={() => setMobile(false)} title="Filters">
        <div className="p-5">{Filters}</div>
        <div className="sticky bottom-0 flex gap-2 border-t border-line bg-white p-4"><button onClick={() => setF(empty)} className="btn-outline flex-1">Clear</button><button onClick={() => setMobile(false)} className="btn-primary flex-1">Show {list.length} products</button></div>
      </Modal>
    </div>
  );
}
