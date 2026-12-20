'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Pencil, Plus, Search, Trash2, Star } from 'lucide-react';
import { PageHead, TableWrap, Td, Th, Toggle } from '@/components/admin/ui';
import Modal from '@/components/ui/Modal';
import { useDB } from '@/store/db';
import { inr, pct } from '@/lib/format';
import { totalStock } from '@/lib/catalog';
export default function Products() {
  const products = useDB((s) => s.products);
  const cats = useDB((s) => s.categories);
  const upsert = useDB((s) => s.upsert);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [st, setSt] = useState('');
  const [del, setDel] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const list = useMemo(() => products.filter((p) => (!cat || p.categoryId === cat) && (!q || `${p.name} ${p.brand} ${p.variants.map((v) => v.sku).join(' ')}`.toLowerCase().includes(q.toLowerCase())) && (!st || (st === 'live' ? p.active : st === 'hidden' ? !p.active : st === 'out' ? totalStock(p) === 0 : p.featured))), [products, q, cat, st]);
  const PER = 25; const pages = Math.ceil(list.length / PER);
  return (
    <div>
      <PageHead title="Products" sub={`${products.length} products in catalogue`}><Link href="/admin/products/new" className="btn-primary"><Plus size={16} />Add product</Link></PageHead>
      <div className="mb-3 flex flex-wrap gap-2">
        <div className="relative min-w-[220px] flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" /><input className="input pl-9" placeholder="Search name, brand or SKU" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} /></div>
        <select className="input w-auto" value={cat} onChange={(e) => { setCat(e.target.value); setPage(0); }} aria-label="Category"><option value="">All categories</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select className="input w-auto" value={st} onChange={(e) => { setSt(e.target.value); setPage(0); }} aria-label="Status"><option value="">All statuses</option><option value="live">Live</option><option value="hidden">Hidden</option><option value="out">Out of stock</option><option value="featured">Featured</option></select>
      </div>
      <TableWrap>
        <thead className="bg-canvas"><tr><Th>Product</Th><Th>Category</Th><Th>Price</Th><Th>Stock</Th><Th>Featured</Th><Th>Live</Th><Th className="text-right">Actions</Th></tr></thead>
        <tbody className="divide-y divide-line">
          {list.slice(page * PER, page * PER + PER).map((p) => { const v = p.variants[0]; const s = totalStock(p); return (
            <tr key={p.id} className="hover:bg-canvas/60">
              <Td><div className="flex items-center gap-3"><span className="relative h-11 w-11 shrink-0 rounded-xl bg-canvas"><Image src={p.images[0]} alt="" fill sizes="44px" className="object-contain p-1" /></span><div className="min-w-0"><Link href={`/admin/products/${p.id}`} className="line-clamp-1 font-semibold hover:text-brand-700">{p.name}</Link><div className="text-xs text-ink-3">{p.brand} · {p.variants.length} variant{p.variants.length > 1 ? 's' : ''}</div></div></div></Td>
              <Td className="text-xs text-ink-2">{cats.find((c) => c.id === p.categoryId)?.name}</Td>
              <Td><div className="font-semibold">{inr(v.price)}</div>{v.mrp > v.price && <div className="text-xs text-ink-3"><span className="line-through">{inr(v.mrp)}</span> · {pct(v.mrp, v.price)}% off</div>}</Td>
              <Td><span className={`badge ${s === 0 ? 'bg-red-50 text-red-700' : s <= 15 ? 'bg-amber-50 text-amber-800' : 'bg-brand-50 text-brand-700'}`}>{s === 0 ? 'Out of stock' : `${s} units`}</span></Td>
              <Td><button onClick={() => { upsert('products', { ...p, featured: !p.featured }); toast.success(p.featured ? 'Removed from featured' : 'Marked featured'); }} aria-label="Toggle featured"><Star size={18} className={p.featured ? 'fill-gold text-gold' : 'text-ink-4'} /></button></Td>
              <Td><Toggle on={p.active} label="Live" onChange={(b) => { upsert('products', { ...p, active: b }); toast.success(b ? 'Product is live' : 'Product hidden from store'); }} /></Td>
              <Td className="text-right"><div className="flex justify-end gap-1"><Link href={`/admin/products/${p.id}`} className="rounded-lg p-2 text-ink-3 hover:bg-canvas" aria-label="Edit"><Pencil size={15} /></Link><button onClick={() => setDel(p.id)} className="rounded-lg p-2 text-ink-3 hover:bg-red-50 hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button></div></Td>
            </tr>); })}
          {!list.length && <tr><td colSpan={7} className="p-10 text-center text-ink-3">No products found.</td></tr>}
        </tbody>
      </TableWrap>
      {pages > 1 && <div className="mt-3 flex items-center justify-between text-sm"><span className="text-ink-3">Page {page + 1} of {pages} · {list.length} products</span><div className="flex gap-2"><button disabled={page === 0} onClick={() => setPage(page - 1)} className="btn-outline py-1.5">Previous</button><button disabled={page >= pages - 1} onClick={() => setPage(page + 1)} className="btn-outline py-1.5">Next</button></div></div>}
      <Modal open={!!del} onClose={() => setDel(null)} title="Delete product?"><div className="space-y-3 p-5"><p className="text-sm text-ink-2">This removes <b>{products.find((p) => p.id === del)?.name}</b> from the catalogue. Past orders keep their item details.</p><div className="flex gap-2"><button onClick={() => setDel(null)} className="btn-outline flex-1">Cancel</button><button onClick={() => { useDB.getState().remove('products', del!); setDel(null); toast.success('Product deleted'); }} className="btn-danger flex-1">Delete</button></div></div></Modal>
    </div>
  );
}
