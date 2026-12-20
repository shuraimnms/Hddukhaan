'use client';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { Field, PageHead, Toggle } from '@/components/admin/ui';
import { THEMES } from '@/components/store/Hero';
import Modal from '@/components/ui/Modal';
import { useDB } from '@/store/db';
import type { Banner } from '@/lib/types';
import { uid } from '@/lib/format';
export default function Homepage() {
  const banners = useDB((s) => s.banners);
  const products = useDB((s) => s.products);
  const upsert = useDB((s) => s.upsert);
  const [e, setE] = useState<Banner | null>(null);
  const [pq, setPq] = useState('');
  const featured = products.filter((p) => p.featured);
  const picks = useMemo(() => products.filter((p) => !p.featured && pq && p.name.toLowerCase().includes(pq.toLowerCase())).slice(0, 6), [products, pq]);
  const group = (pl: Banner['placement']) => banners.filter((b) => b.placement === pl).sort((a, b) => a.sort - b.sort);
  const move = (b: Banner, d: number) => { const g = group(b.placement); const i = g.findIndex((x) => x.id === b.id); const o = g[i + d]; if (!o) return; upsert('banners', { ...b, sort: o.sort }); upsert('banners', { ...o, sort: b.sort }); };
  const List = ({ pl, title }: { pl: Banner['placement']; title: string }) => (
    <div className="card p-5">
      <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">{title}</h2><button onClick={() => setE({ id: uid('b'), title: '', subtitle: '', cta: 'Shop now', href: '/deals', images: [products[0].images[0]], theme: 'green', placement: pl, sort: group(pl).length + 1, active: true })} className="btn-outline py-1.5 text-xs"><Plus size={14} />Add</button></div>
      <div className="space-y-2">{group(pl).map((b, i, arr) => (
        <div key={b.id} className="flex items-center gap-3 rounded-2xl border border-line p-2.5">
          <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-xl" style={{ background: THEMES[b.theme].bg }}><Image src={b.images[0]} alt="" width={44} height={44} className="absolute bottom-0 right-1" unoptimized={b.images[0].startsWith('data:')} /></div>
          <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold">{b.title}</div><div className="truncate text-xs text-ink-3">{b.href}</div></div>
          <div className="flex items-center gap-1"><button disabled={i === 0} onClick={() => move(b, -1)} className="rounded p-1 disabled:opacity-30" aria-label="Up"><ArrowUp size={14} /></button><button disabled={i === arr.length - 1} onClick={() => move(b, 1)} className="rounded p-1 disabled:opacity-30" aria-label="Down"><ArrowDown size={14} /></button><Toggle on={b.active} label="Active" onChange={(x) => upsert('banners', { ...b, active: x })} /><button onClick={() => setE(b)} className="rounded-lg p-1.5 text-ink-3 hover:bg-canvas" aria-label="Edit"><Pencil size={14} /></button><button onClick={() => { useDB.getState().remove('banners', b.id); toast.success('Banner removed'); }} className="rounded-lg p-1.5 text-ink-3 hover:text-red-600" aria-label="Delete"><Trash2 size={14} /></button></div>
        </div>))}</div>
    </div>
  );
  return (
    <div>
      <PageHead title="Homepage & banners" sub="Control the hero carousel, promo cards and featured products" />
      <div className="grid gap-4 xl:grid-cols-2"><List pl="hero" title="Hero carousel" /><List pl="promo" title="Promo cards" /></div>
      <div className="card mt-4 p-5">
        <h2 className="font-bold">Featured products ({featured.length})</h2>
        <p className="text-xs text-ink-3">Featured items appear in &quot;Handpicked for you&quot; for new visitors.</p>
        <input className="input mt-3" placeholder="Search a product to feature" value={pq} onChange={(e) => setPq(e.target.value)} />
        {picks.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{picks.map((p) => <button key={p.id} onClick={() => { upsert('products', { ...p, featured: true }); toast.success(`${p.name} featured`); }} className="chip"><Plus size={12} />{p.name}</button>)}</div>}
        <div className="mt-3 flex flex-wrap gap-2">{featured.map((p) => <span key={p.id} className="chip chip-active"><Star size={12} className="fill-gold text-gold" />{p.name}<button onClick={() => upsert('products', { ...p, featured: false })} aria-label="Remove" className="ml-1">×</button></span>)}</div>
      </div>
      <Modal open={!!e} onClose={() => setE(null)} title="Banner">{e && <div className="space-y-4 p-5">
        <div className="relative h-32 overflow-hidden rounded-2xl p-4" style={{ background: THEMES[e.theme].bg }}><div className={`max-w-[65%] text-lg font-extrabold ${THEMES[e.theme].text}`}>{e.title || 'Banner title'}</div><div className={`max-w-[65%] text-xs ${THEMES[e.theme].sub}`}>{e.subtitle}</div><Image src={e.images[0]} alt="" width={90} height={90} className="absolute bottom-1 right-3" unoptimized={e.images[0].startsWith('data:')} /></div>
        <Field label="Title"><input className="input" value={e.title} onChange={(x) => setE({ ...e, title: x.target.value })} /></Field>
        <Field label="Subtitle"><input className="input" value={e.subtitle} onChange={(x) => setE({ ...e, subtitle: x.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Button text"><input className="input" value={e.cta} onChange={(x) => setE({ ...e, cta: x.target.value })} /></Field><Field label="Link"><select className="input" value={e.href} onChange={(x) => setE({ ...e, href: x.target.value })}><option value="/deals">Deals page</option>{useDB.getState().categories.map((c) => <option key={c.id} value={`/c/${c.slug}`}>{c.name}</option>)}</select></Field></div>
        <Field label="Theme"><div className="flex flex-wrap gap-2">{Object.keys(THEMES).map((t) => <button key={t} onClick={() => setE({ ...e, theme: t as Banner['theme'] })} className={`h-9 w-14 rounded-xl ring-2 ${e.theme === t ? 'ring-brand-600' : 'ring-transparent'}`} style={{ background: THEMES[t].bg }} aria-label={t} />)}</div></Field>
        <Field label="Product images (pick up to 3)"><div className="grid max-h-40 grid-cols-8 gap-1.5 overflow-y-auto rounded-xl bg-canvas p-2">{products.slice(0, 120).map((p) => { const on = e.images.includes(p.images[0]); return <button key={p.id} onClick={() => setE({ ...e, images: on ? e.images.filter((x) => x !== p.images[0]) : [...e.images, p.images[0]].slice(-3) })} className={`relative aspect-square rounded-lg bg-white ring-2 ${on ? 'ring-brand-600' : 'ring-transparent'}`} title={p.name}><Image src={p.images[0]} alt={p.name} fill sizes="40px" className="object-contain p-0.5" /></button>; })}</div></Field>
        <div className="flex gap-2"><button onClick={() => setE(null)} className="btn-outline flex-1">Cancel</button><button onClick={() => { if (!e.title.trim() || !e.images.length) return toast.error('Add a title and at least one image'); upsert('banners', e); setE(null); toast.success('Banner saved. Check the storefront.'); }} className="btn-primary flex-1">Save banner</button></div>
      </div>}</Modal>
    </div>
  );
}
