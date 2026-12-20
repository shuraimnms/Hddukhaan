'use client';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, ImagePlus } from 'lucide-react';
import { Field, PageHead, TableWrap, Td, Th, Toggle, fileToDataUrl } from '@/components/admin/ui';
import Modal from '@/components/ui/Modal';
import { useDB } from '@/store/db';
import type { Category } from '@/lib/types';
import { uid } from '@/lib/format';
export default function Categories() {
  const cats = useDB((s) => s.categories).slice().sort((a, b) => a.sort - b.sort);
  const products = useDB((s) => s.products);
  const upsert = useDB((s) => s.upsert);
  const [edit, setEdit] = useState<Category | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const move = (c: Category, d: number) => { const i = cats.findIndex((x) => x.id === c.id); const o = cats[i + d]; if (!o) return; upsert('categories', { ...c, sort: o.sort }); upsert('categories', { ...o, sort: c.sort }); };
  const save = () => {
    if (!edit) return;
    if (edit.name.trim().length < 2) return toast.error('Enter a category name');
    const slug = edit.slug || edit.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (cats.some((c) => c.slug === slug && c.id !== edit.id)) return toast.error('Another category already uses this name');
    upsert('categories', { ...edit, slug }); toast.success('Category saved'); setEdit(null);
  };
  return (
    <div>
      <PageHead title="Categories" sub={`${cats.length} departments`}><button onClick={() => setEdit({ id: uid('c'), slug: '', name: '', image: '/img/ui-basket.webp', bg: '#ECF8EE', accent: '#1E8E3E', tagline: '', sort: cats.length + 1, active: true })} className="btn-primary"><Plus size={16} />Add category</button></PageHead>
      <TableWrap>
        <thead className="bg-canvas"><tr><Th>Order</Th><Th>Category</Th><Th>Products</Th><Th>Live</Th><Th className="text-right">Actions</Th></tr></thead>
        <tbody className="divide-y divide-line">{cats.map((c, i) => { const n = products.filter((p) => p.categoryId === c.id).length; return (
          <tr key={c.id}>
            <Td><div className="flex gap-1"><button disabled={i === 0} onClick={() => move(c, -1)} className="rounded p-1 hover:bg-canvas disabled:opacity-30" aria-label="Move up"><ArrowUp size={14} /></button><button disabled={i === cats.length - 1} onClick={() => move(c, 1)} className="rounded p-1 hover:bg-canvas disabled:opacity-30" aria-label="Move down"><ArrowDown size={14} /></button></div></Td>
            <Td><div className="flex items-center gap-3"><span className="relative grid h-11 w-11 place-items-center rounded-xl" style={{ background: c.bg }}><Image src={c.image} alt="" width={30} height={30} unoptimized={c.image.startsWith('data:')} /></span><div><div className="font-semibold">{c.name}</div><div className="text-xs text-ink-3">{c.tagline}</div></div></div></Td>
            <Td>{n}</Td>
            <Td><Toggle on={c.active} label="Live" onChange={(b) => { upsert('categories', { ...c, active: b }); toast.success(b ? 'Category visible' : 'Category hidden'); }} /></Td>
            <Td className="text-right"><div className="flex justify-end gap-1"><button onClick={() => setEdit(c)} className="rounded-lg p-2 text-ink-3 hover:bg-canvas" aria-label="Edit"><Pencil size={15} /></button><button onClick={() => { if (n) return toast.error(`Move or delete its ${n} products first`); useDB.getState().remove('categories', c.id); toast.success('Category deleted'); }} className="rounded-lg p-2 text-ink-3 hover:bg-red-50 hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button></div></Td>
          </tr>); })}</tbody>
      </TableWrap>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit && cats.some((c) => c.id === edit.id) ? 'Edit category' : 'Add category'}>
        {edit && <div className="space-y-4 p-5">
          <div className="flex items-center gap-4"><button onClick={() => fileRef.current?.click()} className="relative grid h-20 w-20 place-items-center rounded-2xl border-2 border-dashed border-line" style={{ background: edit.bg }}><Image src={edit.image} alt="" width={50} height={50} unoptimized={edit.image.startsWith('data:')} /><span className="absolute -bottom-2 -right-2 rounded-full bg-white p-1 shadow"><ImagePlus size={14} /></span></button><input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setEdit({ ...edit, image: await fileToDataUrl(f, 240) }); }} /><p className="text-xs text-ink-3">Tap to upload a category icon</p></div>
          <Field label="Name"><input className="input" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field label="Tagline"><input className="input" value={edit.tagline} onChange={(e) => setEdit({ ...edit, tagline: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Background"><input type="color" className="h-11 w-full rounded-xl border border-line" value={edit.bg} onChange={(e) => setEdit({ ...edit, bg: e.target.value })} /></Field><Field label="Accent"><input type="color" className="h-11 w-full rounded-xl border border-line" value={edit.accent} onChange={(e) => setEdit({ ...edit, accent: e.target.value })} /></Field></div>
          <div className="flex gap-2"><button onClick={() => setEdit(null)} className="btn-outline flex-1">Cancel</button><button onClick={save} className="btn-primary flex-1">Save</button></div>
        </div>}
      </Modal>
    </div>
  );
}
