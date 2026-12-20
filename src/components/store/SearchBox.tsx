'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Search, X, TrendingUp, ArrowUpRight } from 'lucide-react';
import { useDB } from '@/store/db';
import { searchProducts, BRANDS } from '@/lib/catalog';

const HINTS = ['milk', 'atta', 'bananas', 'chips', 'ghee', 'paneer', 'eggs', 'detergent', 'headphones', 'dog food'];
export default function SearchBox({ autoFocus = false, onDone }: { autoFocus?: boolean; onDone?: () => void }) {
  const router = useRouter();
  const products = useDB((s) => s.products);
  const cats = useDB((s) => s.categories);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const [hint, setHint] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = setInterval(() => setHint((h) => (h + 1) % HINTS.length), 2200); return () => clearInterval(t); }, []);
  useEffect(() => { const f = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, []);
  const res = useMemo(() => (q.trim() ? searchProducts(products.filter((p) => p.active), q, cats).slice(0, 6) : []), [q, products, cats]);
  const catRes = useMemo(() => (q.trim() ? cats.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())).slice(0, 3) : []), [q, cats]);
  const brandRes = useMemo(() => (q.trim() ? BRANDS.filter((b) => b.name.toLowerCase().includes(q.toLowerCase())).slice(0, 3) : []), [q]);
  const go = (term: string) => { if (!term.trim()) return; setOpen(false); onDone?.(); router.push(`/search?q=${encodeURIComponent(term.trim())}`); };
  return (
    <div ref={box} className="relative w-full">
      <form onSubmit={(e) => { e.preventDefault(); go(q); }} className="relative">
        <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
        <input
          autoFocus={autoFocus} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(-1); }} onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(res.length - 1, h + 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(-1, h - 1)); }
            if (e.key === 'Enter' && hi >= 0 && res[hi]) { e.preventDefault(); setOpen(false); onDone?.(); router.push(`/p/${res[hi].slug}`); }
            if (e.key === 'Escape') setOpen(false);
          }}
          aria-label="Search products" placeholder={`Search for "${HINTS[hint]}"`}
          className="h-11 w-full rounded-xl border border-line bg-canvas pl-10 pr-10 text-sm transition placeholder:text-ink-4 focus:border-brand-500 focus:bg-white focus:shadow-ring"
        />
        {q && <button type="button" onClick={() => setQ('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-3" aria-label="Clear"><X size={16} /></button>}
      </form>
      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-2xl border border-line bg-white shadow-lift animate-fadeUp">
          {!q.trim() ? (
            <div className="p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-3"><TrendingUp size={14} /> Trending searches</div>
              <div className="flex flex-wrap gap-2">{HINTS.map((h) => <button key={h} onClick={() => { setQ(h); go(h); }} className="chip">{h}</button>)}</div>
            </div>
          ) : res.length + catRes.length + brandRes.length === 0 ? (
            <div className="p-5 text-sm text-ink-3">No matches for &quot;{q}&quot;. Try &quot;rice&quot;, &quot;milk&quot; or &quot;soap&quot;.</div>
          ) : (
            <div className="max-h-[70vh] overflow-y-auto py-2">
              {res.map((p, i) => (
                <Link key={p.id} href={`/p/${p.slug}`} onClick={() => { setOpen(false); onDone?.(); }} onMouseEnter={() => setHi(i)} className={`flex items-center gap-3 px-4 py-2 ${i === hi ? 'bg-brand-50' : ''}`}>
                  <span className="relative h-10 w-10 shrink-0 rounded-lg bg-canvas"><Image src={p.images[0]} alt="" fill sizes="40px" className="object-contain p-1" /></span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{p.name}</span><span className="text-xs text-ink-3">{p.variants[0].label} · ₹{p.variants[0].price}</span></span>
                  <ArrowUpRight size={15} className="text-ink-4" />
                </Link>
              ))}
              {(catRes.length > 0 || brandRes.length > 0) && <div className="mx-4 my-2 border-t border-line" />}
              {catRes.map((c) => <Link key={c.id} href={`/c/${c.slug}`} onClick={() => { setOpen(false); onDone?.(); }} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-canvas"><span className="badge bg-brand-50 text-brand-700">Category</span>{c.name}</Link>)}
              {brandRes.map((b) => <Link key={b.slug} href={`/search?brand=${encodeURIComponent(b.name)}`} onClick={() => { setOpen(false); onDone?.(); }} className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-canvas"><span className="badge bg-indigo-50 text-indigo-700">Brand</span>{b.name}</Link>)}
              <button onClick={() => go(q)} className="mt-1 w-full border-t border-line px-4 py-3 text-left text-sm font-semibold text-brand-700 hover:bg-brand-50">See all results for &quot;{q}&quot;</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
