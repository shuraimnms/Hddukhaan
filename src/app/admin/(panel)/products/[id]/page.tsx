'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { ChevronLeft, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { Field, PageHead, Toggle, fileToDataUrl } from '@/components/admin/ui';
import { useDB } from '@/store/db';
import type { Product, Variant } from '@/lib/types';
import { uid } from '@/lib/format';
const TAGS = ['bestseller', 'trending', 'new', 'flash', 'organic', 'daily'];
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export default function ProductForm() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const isNew = id === 'new';
  const existing = useDB((s) => s.products.find((p) => p.id === id));
  const cats = useDB((s) => s.categories);
  const fileRef = useRef<HTMLInputElement>(null);
  const [p, setP] = useState<Product>(() => existing ?? { id: uid('p'), slug: '', name: '', brand: '', categoryId: cats[0]?.id ?? '', description: '', highlights: ['Quality assured', 'Hygienically packed'], images: [], variants: [{ id: uid('v'), label: '1 pc', mrp: 100, price: 90, stock: 50, sku: 'HD' + Math.floor(Math.random() * 90000 + 10000) }], tags: [], rating: 4.5, ratingCount: 0, gst: 5, popularity: 100, createdAt: new Date().toISOString(), featured: false, active: true });
  const [err, setErr] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  if (!isNew && !existing) return <div className="card p-10 text-center">Product not found. <Link href="/admin/products" className="font-semibold text-brand-700">Back</Link></div>;
  const setV = (i: number, patch: Partial<Variant>) => setP({ ...p, variants: p.variants.map((v, k) => (k === i ? { ...v, ...patch } : v)) });
  const save = () => {
    const e: Record<string, string> = {};
    if (p.name.trim().length < 3) e.name = 'Enter a product name';
    if (!p.brand.trim()) e.brand = 'Enter a brand';
    if (!p.images.length) e.images = 'Add at least one image';
    if (!p.variants.length) e.variants = 'Add at least one variant';
    p.variants.forEach((v, i) => { if (!v.label.trim() || v.price <= 0 || v.mrp < v.price || v.stock < 0) e[`v${i}`] = 'Check label, price (must be ≤ MRP) and stock'; });
    setErr(e); if (Object.keys(e).length) return toast.error('Please fix the highlighted fields');
    let slug = p.slug || slugify(p.name);
    if (useDB.getState().products.some((x) => x.slug === slug && x.id !== p.id)) slug = `${slug}-${p.id.slice(-4)}`;
    useDB.getState().upsert('products', { ...p, slug, name: p.name.trim(), brand: p.brand.trim() });
    toast.success(isNew ? 'Product added' : 'Product saved');
    router.push('/admin/products');
  };
  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try { const urls = await Promise.all([...files].slice(0, 4).map((f) => fileToDataUrl(f))); setP((x) => ({ ...x, images: [...x.images, ...urls].slice(0, 6) })); toast.success('Image uploaded (stored in this browser for the demo)'); }
    catch { toast.error('Could not read that image'); }
    setUploading(false);
  };
  const cat = cats.find((c) => c.id === p.categoryId);
  return (
    <div>
      <Link href="/admin/products" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-ink-3 hover:text-ink"><ChevronLeft size={16} />Products</Link>
      <PageHead title={isNew ? 'Add product' : 'Edit product'} sub={isNew ? 'Create a new catalogue item' : p.name}><Link href="/admin/products" className="btn-outline">Cancel</Link><button onClick={save} className="btn-primary">{isNew ? 'Add product' : 'Save changes'}</button></PageHead>
      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <div className="card space-y-4 p-5">
            <h2 className="font-bold">Basic details</h2>
            <Field label="Product name"><input className={`input ${err.name ? 'border-red-400' : ''}`} value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Brand"><input className={`input ${err.brand ? 'border-red-400' : ''}`} value={p.brand} onChange={(e) => setP({ ...p, brand: e.target.value })} /></Field>
              <Field label="Category"><select className="input" value={p.categoryId} onChange={(e) => setP({ ...p, categoryId: e.target.value })}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
              <Field label="GST %"><select className="input" value={p.gst} onChange={(e) => setP({ ...p, gst: Number(e.target.value) })}>{[0, 5, 12, 18, 28].map((g) => <option key={g} value={g}>{g}%</option>)}</select></Field>
            </div>
            <Field label="Description"><textarea className="input min-h-[100px]" value={p.description} onChange={(e) => setP({ ...p, description: e.target.value })} /></Field>
            <Field label="Highlights" hint="One per line"><textarea className="input min-h-[80px]" value={p.highlights.join('\n')} onChange={(e) => setP({ ...p, highlights: e.target.value.split('\n') })} onBlur={() => setP({ ...p, highlights: p.highlights.map((h) => h.trim()).filter(Boolean) })} /></Field>
          </div>
          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Variants, pricing & stock</h2><button onClick={() => setP({ ...p, variants: [...p.variants, { id: uid('v'), label: '', mrp: 0, price: 0, stock: 0, sku: 'HD' + Math.floor(Math.random() * 90000 + 10000) }] })} className="btn-outline py-1.5 text-xs"><Plus size={14} />Add variant</button></div>
            <div className="space-y-3">{p.variants.map((v, i) => (
              <div key={v.id} className={`grid grid-cols-2 gap-2 rounded-2xl border p-3 sm:grid-cols-[1.3fr_1fr_1fr_1fr_1.2fr_auto] ${err[`v${i}`] ? 'border-red-300 bg-red-50/40' : 'border-line'}`}>
                <Field label="Unit / size"><input className="input" value={v.label} onChange={(e) => setV(i, { label: e.target.value })} placeholder="e.g. 1 kg" /></Field>
                <Field label="MRP ₹"><input type="number" min={0} className="input" value={v.mrp} onChange={(e) => setV(i, { mrp: Number(e.target.value) })} /></Field>
                <Field label="Price ₹"><input type="number" min={0} className="input" value={v.price} onChange={(e) => setV(i, { price: Number(e.target.value) })} /></Field>
                <Field label="Stock"><input type="number" min={0} className="input" value={v.stock} onChange={(e) => setV(i, { stock: Number(e.target.value) })} /></Field>
                <Field label="SKU"><input className="input" value={v.sku} onChange={(e) => setV(i, { sku: e.target.value })} /></Field>
                <button disabled={p.variants.length === 1} onClick={() => setP({ ...p, variants: p.variants.filter((_, k) => k !== i) })} className="self-end rounded-lg p-2.5 text-ink-3 hover:bg-red-50 hover:text-red-600 disabled:opacity-30" aria-label="Remove variant"><Trash2 size={16} /></button>
                {err[`v${i}`] && <p className="col-span-full text-xs text-red-600">{err[`v${i}`]}</p>}
              </div>))}</div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="mb-3 font-bold">Images</h2>
            <div className="grid grid-cols-3 gap-2">
              {p.images.map((src, i) => <div key={i} className="group relative aspect-square rounded-xl" style={{ background: cat?.bg }}><Image src={src} alt="" fill sizes="100px" className="object-contain p-1.5" unoptimized={src.startsWith('data:')} /><button onClick={() => setP({ ...p, images: p.images.filter((_, k) => k !== i) })} className="absolute right-1 top-1 rounded-full bg-white p-0.5 opacity-0 shadow group-hover:opacity-100" aria-label="Remove image"><X size={12} /></button>{i === 0 && <span className="badge absolute bottom-1 left-1 bg-white text-ink">Main</span>}</div>)}
              <button onClick={() => fileRef.current?.click()} disabled={uploading} className={`grid aspect-square place-items-center rounded-xl border-2 border-dashed text-xs font-semibold text-ink-3 hover:border-brand-400 ${err.images ? 'border-red-400' : 'border-line'}`}><span className="flex flex-col items-center gap-1"><ImagePlus size={20} />{uploading ? 'Uploading' : 'Upload'}</span></button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />
            <p className="mt-2 text-[11px] text-ink-3">Demo: images are resized and saved in this browser. In production they go to cloud storage.</p>
          </div>
          <div className="card space-y-3 p-5">
            <h2 className="font-bold">Visibility</h2>
            <div className="flex items-center justify-between text-sm"><span>Live on store</span><Toggle on={p.active} onChange={(b) => setP({ ...p, active: b })} label="Live" /></div>
            <div className="flex items-center justify-between text-sm"><span>Featured on homepage</span><Toggle on={p.featured} onChange={(b) => setP({ ...p, featured: b })} label="Featured" /></div>
            <div><div className="label">Tags</div><div className="flex flex-wrap gap-2">{TAGS.map((t) => <button key={t} onClick={() => setP({ ...p, tags: p.tags.includes(t) ? p.tags.filter((x) => x !== t) : [...p.tags, t] })} className={`chip capitalize ${p.tags.includes(t) ? 'chip-active' : ''}`}>{t}</button>)}</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}
