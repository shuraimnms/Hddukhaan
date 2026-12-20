'use client';
import Image from 'next/image';
import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { PackagePlus, Search } from 'lucide-react';
import { PageHead, TableWrap, Td, Th, downloadCSV, useAdminUI } from '@/components/admin/ui';
import { useDB } from '@/store/db';
import { stockAt } from '@/lib/catalog';
import { inr } from '@/lib/format';
function Inner() {
  const sp = useSearchParams();
  const products = useDB((s) => s.products);
  const cats = useDB((s) => s.categories);
  const stores = useDB((s) => s.stores);
  const setStock = useDB((s) => s.setStock);
  const scoped = useAdminUI((s) => s.storeId);
  const [storeId, setStoreId] = useState(scoped === 'all' ? 's1' : scoped);
  const [q, setQ] = useState('');
  const [low, setLow] = useState(sp.get('low') === '1');
  const [cat, setCat] = useState('');
  const [draft, setDraft] = useState<Record<string, string>>({});
  const rows = useMemo(() => products.flatMap((p) => p.variants.map((v) => ({ p, v, s: stockAt(v, storeId) }))).filter(({ p, v, s }) => (!cat || p.categoryId === cat) && (!low || s <= 10) && (!q || `${p.name} ${v.sku}`.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => a.s - b.s), [products, storeId, q, low, cat]);
  const value = rows.reduce((a, r) => a + r.s * r.v.price, 0);
  const commit = (pid: string, vid: string, key: string) => { const n = Number(draft[key]); if (draft[key] === undefined || Number.isNaN(n) || n < 0) return; setStock(pid, vid, Math.round(n), storeId); setDraft((d) => { const x = { ...d }; delete x[key]; return x; }); toast.success('Stock updated'); };
  return (
    <div>
      <PageHead title="Inventory" sub={`Stock levels per store · ${rows.length} SKUs · stock value ${inr(value)}`}>
        <button onClick={() => { rows.filter((r) => r.s <= 10).forEach((r) => setStock(r.p.id, r.v.id, r.s + 50, storeId)); toast.success('Added 50 units to every low-stock SKU'); }} className="btn-primary"><PackagePlus size={16} />Restock all low items (+50)</button>
        <button onClick={() => downloadCSV('inventory.csv', [['SKU', 'Product', 'Variant', 'Store', 'Stock', 'Price'], ...rows.map((r) => [r.v.sku, r.p.name, r.v.label, stores.find((s) => s.id === storeId)?.name ?? '', r.s, r.v.price])])} className="btn-outline">Export</button>
      </PageHead>
      <div className="mb-3 flex flex-wrap gap-2">
        <select className="input w-auto" value={storeId} onChange={(e) => setStoreId(e.target.value)} aria-label="Store">{stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        <div className="relative min-w-[200px] flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" /><input className="input pl-9" placeholder="Search product or SKU" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input w-auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category"><option value="">All categories</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <button onClick={() => setLow(!low)} className={`chip px-4 ${low ? 'chip-active' : ''}`}>Low stock only</button>
      </div>
      <TableWrap>
        <thead className="bg-canvas"><tr><Th>Product</Th><Th>SKU</Th><Th>Status</Th><Th>Stock</Th><Th>Quick adjust</Th></tr></thead>
        <tbody className="divide-y divide-line">{rows.slice(0, 150).map(({ p, v, s }) => { const key = `${v.id}`; return (
          <tr key={v.id}>
            <Td><div className="flex items-center gap-3"><span className="relative h-10 w-10 shrink-0 rounded-lg bg-canvas"><Image src={p.images[0]} alt="" fill sizes="40px" className="object-contain p-1" /></span><div><div className="line-clamp-1 font-medium">{p.name}</div><div className="text-xs text-ink-3">{v.label}</div></div></div></Td>
            <Td className="font-mono text-xs">{v.sku}</Td>
            <Td><span className={`badge ${s === 0 ? 'bg-red-50 text-red-700' : s <= 10 ? 'bg-amber-50 text-amber-800' : 'bg-brand-50 text-brand-700'}`}>{s === 0 ? 'Out of stock' : s <= 10 ? 'Low' : 'In stock'}</span></Td>
            <Td><input type="number" min={0} aria-label="Stock" className="input w-24 py-1.5" value={draft[key] ?? s} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} onBlur={() => commit(p.id, v.id, key)} onKeyDown={(e) => e.key === 'Enter' && commit(p.id, v.id, key)} /></Td>
            <Td><div className="flex gap-1">{[-5, 10, 25].map((d) => <button key={d} onClick={() => { setStock(p.id, v.id, s + d, storeId); toast.success(`Stock ${d > 0 ? '+' : ''}${d}`); }} className="rounded-lg border border-line px-2 py-1 text-xs font-semibold hover:border-brand-400">{d > 0 ? `+${d}` : d}</button>)}</div></Td>
          </tr>); })}
          {!rows.length && <tr><td colSpan={5} className="p-10 text-center text-ink-3">Nothing here. All good!</td></tr>}
        </tbody>
      </TableWrap>
      {rows.length > 150 && <p className="mt-2 text-xs text-ink-3">Showing the 150 lowest-stock SKUs. Use search to find others.</p>}
    </div>
  );
}
export default function Inventory() { return <Suspense><Inner /></Suspense>; }
