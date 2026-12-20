'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Building2, Pencil, Plus } from 'lucide-react';
import { Field, PageHead, Toggle } from '@/components/admin/ui';
import Modal from '@/components/ui/Modal';
import { useDB } from '@/store/db';
import type { Store } from '@/lib/types';
import { inr, uid } from '@/lib/format';
export default function Stores() {
  const stores = useDB((s) => s.stores);
  const orders = useDB((s) => s.orders);
  const zones = useDB((s) => s.zones);
  const riders = useDB((s) => s.riders);
  const [e, setE] = useState<Store | null>(null);
  return (
    <div>
      <PageHead title="Stores & branches" sub="Multi-store setup: each branch has its own inventory, zones, riders, orders and manager"><button onClick={() => setE({ id: uid('s'), name: '', city: '', address: '', phone: '', manager: '', managerEmail: '', active: true, openTime: '07:00', closeTime: '22:00' })} className="btn-primary"><Plus size={16} />Add branch</button></PageHead>
      <div className="grid gap-4 lg:grid-cols-3">{stores.map((s) => { const os = orders.filter((o) => o.storeId === s.id); const rev = os.filter((o) => o.status !== 'cancelled').reduce((a, o) => a + o.total, 0); return (
        <div key={s.id} className="card p-5">
          <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700"><Building2 size={20} /></span><div><div className="font-bold">{s.name}</div><div className="text-xs text-ink-3">{s.city} · {s.openTime}-{s.closeTime}</div></div></div><Toggle on={s.active} label="Active" onChange={(b) => { useDB.getState().upsert('stores', { ...s, active: b }); toast.success(b ? 'Branch active' : 'Branch paused'); }} /></div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center"><div className="rounded-xl bg-canvas p-2"><div className="font-display text-lg font-extrabold">{os.length}</div><div className="text-[11px] text-ink-3">Orders</div></div><div className="rounded-xl bg-canvas p-2"><div className="font-display text-lg font-extrabold">{inr(rev)}</div><div className="text-[11px] text-ink-3">Revenue</div></div><div className="rounded-xl bg-canvas p-2"><div className="font-display text-lg font-extrabold">{zones.filter((z) => z.storeId === s.id).length}</div><div className="text-[11px] text-ink-3">Zones</div></div></div>
          <div className="mt-4 text-sm"><div className="text-xs font-semibold uppercase tracking-wide text-ink-3">Store administrator</div><div className="font-medium">{s.manager}</div><div className="text-xs text-ink-3">{s.managerEmail} · {riders.filter((r) => r.storeId === s.id).length} riders</div><div className="mt-2 text-xs text-ink-2">{s.address}</div></div>
          <button onClick={() => setE(s)} className="btn-outline mt-4 w-full"><Pencil size={14} />Edit branch</button>
        </div>); })}</div>
      <p className="mt-4 text-xs text-ink-3">Use the store switcher at the top to see one branch&apos;s dashboard, orders, zones and inventory.</p>
      <Modal open={!!e} onClose={() => setE(null)} title="Branch">{e && <div className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-3"><Field label="Branch name"><input className="input" value={e.name} onChange={(x) => setE({ ...e, name: x.target.value })} /></Field><Field label="City"><input className="input" value={e.city} onChange={(x) => setE({ ...e, city: x.target.value })} /></Field></div>
        <Field label="Address"><input className="input" value={e.address} onChange={(x) => setE({ ...e, address: x.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Manager"><input className="input" value={e.manager} onChange={(x) => setE({ ...e, manager: x.target.value })} /></Field><Field label="Manager email"><input className="input" value={e.managerEmail} onChange={(x) => setE({ ...e, managerEmail: x.target.value })} /></Field></div>
        <div className="grid grid-cols-3 gap-3"><Field label="Phone"><input className="input" value={e.phone} onChange={(x) => setE({ ...e, phone: x.target.value })} /></Field><Field label="Opens"><input type="time" className="input" value={e.openTime} onChange={(x) => setE({ ...e, openTime: x.target.value })} /></Field><Field label="Closes"><input type="time" className="input" value={e.closeTime} onChange={(x) => setE({ ...e, closeTime: x.target.value })} /></Field></div>
        <div className="flex gap-2"><button onClick={() => setE(null)} className="btn-outline flex-1">Cancel</button><button onClick={() => { if (e.name.trim().length < 3 || !e.city.trim()) return toast.error('Enter branch name and city'); useDB.getState().upsert('stores', e); setE(null); toast.success('Branch saved'); }} className="btn-primary flex-1">Save</button></div>
      </div>}</Modal>
    </div>
  );
}
