'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Field, PageHead, TableWrap, Td, Th, Toggle } from '@/components/admin/ui';
import Modal from '@/components/ui/Modal';
import { useDB } from '@/store/db';
import type { Coupon } from '@/lib/types';
import { fmtDate, uid } from '@/lib/format';
export default function Coupons() {
  const coupons = useDB((s) => s.coupons);
  const upsert = useDB((s) => s.upsert);
  const [e, setE] = useState<Coupon | null>(null);
  const save = () => {
    if (!e) return;
    const code = e.code.trim().toUpperCase();
    if (!/^[A-Z0-9]{4,15}$/.test(code)) return toast.error('Code must be 4-15 letters or numbers');
    if (coupons.some((c) => c.code === code && c.id !== e.id)) return toast.error('This code already exists');
    if (e.type !== 'free_delivery' && e.value <= 0) return toast.error('Enter a discount value');
    if (e.type === 'percent' && e.value > 90) return toast.error('Percent discount cannot exceed 90%');
    upsert('coupons', { ...e, code }); toast.success('Coupon saved'); setE(null);
  };
  return (
    <div>
      <PageHead title="Coupons & discounts" sub="Create offer codes customers can apply at checkout"><button onClick={() => setE({ id: uid('cp'), code: '', description: '', type: 'percent', value: 10, minOrder: 199, maxDiscount: 100, active: true, expiresAt: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10), uses: 0 })} className="btn-primary"><Plus size={16} />New coupon</button></PageHead>
      <TableWrap>
        <thead className="bg-canvas"><tr><Th>Code</Th><Th>Offer</Th><Th>Min order</Th><Th>Expires</Th><Th>Used</Th><Th>Active</Th><Th className="text-right">Actions</Th></tr></thead>
        <tbody className="divide-y divide-line">{coupons.map((c) => { const expired = new Date(c.expiresAt + 'T23:59:59') < new Date(); return (
          <tr key={c.id}>
            <Td><span className="rounded-lg bg-canvas px-2 py-1 font-mono font-bold">{c.code}</span></Td>
            <Td><div className="font-semibold">{c.type === 'percent' ? `${c.value}% off${c.maxDiscount ? ` up to ₹${c.maxDiscount}` : ''}` : c.type === 'flat' ? `₹${c.value} off` : 'Free delivery'}</div><div className="text-xs text-ink-3">{c.description}</div></Td>
            <Td>₹{c.minOrder}</Td><Td className={expired ? 'text-red-600' : ''}>{fmtDate(c.expiresAt)}{expired && ' (expired)'}</Td><Td>{c.uses}</Td>
            <Td><Toggle on={c.active} label="Active" onChange={(b) => { upsert('coupons', { ...c, active: b }); toast.success(b ? 'Coupon activated' : 'Coupon paused'); }} /></Td>
            <Td className="text-right"><div className="flex justify-end gap-1"><button onClick={() => setE(c)} className="rounded-lg p-2 text-ink-3 hover:bg-canvas" aria-label="Edit"><Pencil size={15} /></button><button onClick={() => { useDB.getState().remove('coupons', c.id); toast.success('Coupon deleted'); }} className="rounded-lg p-2 text-ink-3 hover:bg-red-50 hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button></div></Td>
          </tr>); })}</tbody>
      </TableWrap>
      <Modal open={!!e} onClose={() => setE(null)} title="Coupon">
        {e && <div className="space-y-4 p-5">
          <div className="grid grid-cols-2 gap-3"><Field label="Code"><input className="input font-mono uppercase" value={e.code} onChange={(x) => setE({ ...e, code: x.target.value.toUpperCase() })} /></Field><Field label="Type"><select className="input" value={e.type} onChange={(x) => setE({ ...e, type: x.target.value as Coupon['type'] })}><option value="percent">Percent off</option><option value="flat">Flat ₹ off</option><option value="free_delivery">Free delivery</option></select></Field></div>
          <Field label="Description (shown to customers)"><input className="input" value={e.description} onChange={(x) => setE({ ...e, description: x.target.value })} /></Field>
          <div className="grid grid-cols-3 gap-3">
            {e.type !== 'free_delivery' && <Field label={e.type === 'percent' ? 'Percent' : 'Amount ₹'}><input type="number" min={0} className="input" value={e.value} onChange={(x) => setE({ ...e, value: Number(x.target.value) })} /></Field>}
            <Field label="Min order ₹"><input type="number" min={0} className="input" value={e.minOrder} onChange={(x) => setE({ ...e, minOrder: Number(x.target.value) })} /></Field>
            {e.type === 'percent' && <Field label="Max discount ₹"><input type="number" min={0} className="input" value={e.maxDiscount ?? 0} onChange={(x) => setE({ ...e, maxDiscount: Number(x.target.value) || undefined })} /></Field>}
          </div>
          <Field label="Expires on"><input type="date" className="input" value={e.expiresAt} onChange={(x) => setE({ ...e, expiresAt: x.target.value })} /></Field>
          <div className="flex gap-2"><button onClick={() => setE(null)} className="btn-outline flex-1">Cancel</button><button onClick={save} className="btn-primary flex-1">Save coupon</button></div>
        </div>}
      </Modal>
    </div>
  );
}
