'use client';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Bike, Clock, MapPinned, Pencil, Plus, Trash2, Zap } from 'lucide-react';
import { Field, PageHead, StatusBadge, TableWrap, Td, Th, Toggle, useAdminUI } from '@/components/admin/ui';
import Modal from '@/components/ui/Modal';
import { useDB } from '@/store/db';
import type { DeliverySlot, DeliveryZone, Rider } from '@/lib/types';
import { localISO, uid } from '@/lib/format';
export default function Delivery() {
  const [tab, setTab] = useState<'zones' | 'slots' | 'riders' | 'assign'>('zones');
  const scope = useAdminUI((s) => s.storeId);
  const stores = useDB((s) => s.stores);
  const zones = useDB((s) => s.zones).filter((z) => scope === 'all' || z.storeId === scope);
  const slots = useDB((s) => s.slots);
  const riders = useDB((s) => s.riders).filter((r) => scope === 'all' || r.storeId === scope);
  const orders = useDB((s) => s.orders).filter((o) => (scope === 'all' || o.storeId === scope) && ['confirmed', 'processing', 'packed', 'out_for_delivery'].includes(o.status));
  const upsert = useDB((s) => s.upsert);
  const [z, setZ] = useState<DeliveryZone | null>(null);
  const [sl, setSl] = useState<DeliverySlot | null>(null);
  const [r, setR] = useState<Rider | null>(null);
  const [pins, setPins] = useState('');
  const today = localISO(new Date());
  const used = (id: string) => useDB.getState().orders.filter((o) => o.slotId === id && o.deliveryDate === today && o.status !== 'cancelled').length;
  const TABS = [{ k: 'zones', l: 'Zones & pincodes', i: MapPinned }, { k: 'slots', l: 'Time slots', i: Clock }, { k: 'riders', l: 'Delivery partners', i: Bike }, { k: 'assign', l: `Order assignment (${orders.length})`, i: Zap }] as const;
  return (
    <div>
      <PageHead title="Delivery management" sub="Zones, pincode availability, charges, slots, express delivery and rider assignment" />
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">{TABS.map(({ k, l, i: I }) => <button key={k} onClick={() => setTab(k)} className={`chip shrink-0 px-4 py-2 ${tab === k ? 'chip-active' : ''}`}><I size={14} />{l}</button>)}</div>
      {tab === 'zones' && <>
        <div className="mb-3 flex justify-end"><button onClick={() => { const zz = { id: uid('z'), storeId: scope === 'all' ? 's1' : scope, name: '', pincodes: [], baseFee: 30, freeAbove: 399, expressFee: 30, expressAvailable: true, etaMins: 30, active: true }; setZ(zz); setPins(''); }} className="btn-primary"><Plus size={16} />Add zone</button></div>
        <TableWrap>
          <thead className="bg-canvas"><tr><Th>Zone</Th><Th>Pincodes</Th><Th>Delivery fee</Th><Th>Express</Th><Th>ETA</Th><Th>Active</Th><Th /></tr></thead>
          <tbody className="divide-y divide-line">{zones.map((x) => (
            <tr key={x.id}><Td><div className="font-semibold">{x.name}</div><div className="text-xs text-ink-3">{stores.find((s) => s.id === x.storeId)?.name}</div></Td><Td className="max-w-[220px] text-xs">{x.pincodes.join(', ')}</Td><Td>₹{x.baseFee} <span className="text-xs text-ink-3">· free above ₹{x.freeAbove}</span></Td><Td>{x.expressAvailable ? <span className="badge bg-amber-100 text-amber-800">+₹{x.expressFee}</span> : <span className="text-xs text-ink-3">Off</span>}</Td><Td>{x.etaMins} min</Td>
              <Td><Toggle on={x.active} label="Active" onChange={(b) => { upsert('zones', { ...x, active: b }); toast.success(b ? 'Zone enabled' : 'Zone paused, pincodes not serviceable'); }} /></Td>
              <Td className="text-right"><div className="flex justify-end gap-1"><button onClick={() => { setZ(x); setPins(x.pincodes.join(', ')); }} className="rounded-lg p-2 text-ink-3 hover:bg-canvas" aria-label="Edit"><Pencil size={15} /></button><button onClick={() => { useDB.getState().remove('zones', x.id); toast.success('Zone removed'); }} className="rounded-lg p-2 text-ink-3 hover:bg-red-50 hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button></div></Td></tr>))}</tbody>
        </TableWrap>
      </>}
      {tab === 'slots' && <>
        <div className="mb-3 flex justify-end"><button onClick={() => setSl({ id: uid('sl'), storeId: 's1', label: '', start: '10:00', end: '12:00', capacity: 30, active: true })} className="btn-primary"><Plus size={16} />Add slot</button></div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{slots.map((s) => { const u = used(s.id); return (
          <div key={s.id} className="card p-4">
            <div className="flex items-center justify-between"><div className="font-bold">{s.label}</div><Toggle on={s.active} label="Active" onChange={(b) => upsert('slots', { ...s, active: b })} /></div>
            <div className="mt-1 text-xs text-ink-3">Capacity {s.capacity} orders · today {u} booked</div>
            <div className="mt-2 h-1.5 rounded-full bg-canvas"><div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.min(100, (u / s.capacity) * 100)}%` }} /></div>
            <div className="mt-3 flex gap-2"><button onClick={() => setSl(s)} className="btn-outline flex-1 py-1.5 text-xs">Edit</button><button onClick={() => { useDB.getState().remove('slots', s.id); toast.success('Slot removed'); }} className="btn-outline py-1.5 text-xs text-red-600">Delete</button></div>
          </div>); })}</div>
      </>}
      {tab === 'riders' && <>
        <div className="mb-3 flex justify-end"><button onClick={() => setR({ id: uid('r'), storeId: scope === 'all' ? 's1' : scope, name: '', phone: '', vehicle: '', active: true })} className="btn-primary"><Plus size={16} />Add partner</button></div>
        <TableWrap>
          <thead className="bg-canvas"><tr><Th>Partner</Th><Th>Store</Th><Th>Vehicle</Th><Th>Active orders</Th><Th>On duty</Th><Th /></tr></thead>
          <tbody className="divide-y divide-line">{riders.map((x) => (
            <tr key={x.id}><Td><div className="font-semibold">{x.name}</div><div className="text-xs text-ink-3">{x.phone}</div></Td><Td className="text-xs">{stores.find((s) => s.id === x.storeId)?.name}</Td><Td className="text-xs">{x.vehicle}</Td><Td>{orders.filter((o) => o.riderId === x.id).length}</Td><Td><Toggle on={x.active} label="On duty" onChange={(b) => upsert('riders', { ...x, active: b })} /></Td><Td className="text-right"><button onClick={() => setR(x)} className="rounded-lg p-2 text-ink-3 hover:bg-canvas" aria-label="Edit"><Pencil size={15} /></button></Td></tr>))}</tbody>
        </TableWrap>
      </>}
      {tab === 'assign' && (
        <TableWrap>
          <thead className="bg-canvas"><tr><Th>Order</Th><Th>Area</Th><Th>Slot</Th><Th>Status</Th><Th>Delivery partner</Th></tr></thead>
          <tbody className="divide-y divide-line">{orders.map((o) => (
            <tr key={o.id}><Td><Link href={`/admin/orders/${o.orderNo}`} className="font-semibold text-brand-700">{o.orderNo}</Link><div className="text-xs text-ink-3">{o.customerName}</div></Td><Td className="text-xs">{o.address.line2} · {o.address.pincode}</Td><Td className="text-xs">{o.deliveryType === 'express' ? '⚡ ' : ''}{o.slotLabel}</Td><Td><StatusBadge s={o.status} /></Td>
              <Td><select className="input py-1.5" value={o.riderId ?? ''} onChange={(e) => { const rr = riders.find((x) => x.id === e.target.value); useDB.getState().patchOrder(o.orderNo, { riderId: e.target.value || undefined }); if (rr) { useDB.getState().addOrderEvent(o.orderNo, { status: o.status, note: `Delivery partner ${rr.name} assigned`, by: 'Store admin' }); toast.success(`${rr.name} → ${o.orderNo}`); } }} aria-label="Assign rider"><option value="">Unassigned</option>{riders.filter((x) => x.active && x.storeId === o.storeId).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Td></tr>))}
            {!orders.length && <tr><td colSpan={5} className="p-10 text-center text-ink-3">No active orders to assign.</td></tr>}</tbody>
        </TableWrap>
      )}
      <Modal open={!!z} onClose={() => setZ(null)} title="Delivery zone">{z && <div className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-3"><Field label="Zone name"><input className="input" value={z.name} onChange={(e) => setZ({ ...z, name: e.target.value })} /></Field><Field label="Store"><select className="input" value={z.storeId} onChange={(e) => setZ({ ...z, storeId: e.target.value })}>{stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field></div>
        <Field label="Pincodes" hint="Comma separated, 6 digits each"><input className="input" value={pins} onChange={(e) => setPins(e.target.value)} /></Field>
        <div className="grid grid-cols-3 gap-3"><Field label="Delivery fee ₹"><input type="number" className="input" value={z.baseFee} onChange={(e) => setZ({ ...z, baseFee: Number(e.target.value) })} /></Field><Field label="Free above ₹"><input type="number" className="input" value={z.freeAbove} onChange={(e) => setZ({ ...z, freeAbove: Number(e.target.value) })} /></Field><Field label="ETA (mins)"><input type="number" className="input" value={z.etaMins} onChange={(e) => setZ({ ...z, etaMins: Number(e.target.value) })} /></Field></div>
        <div className="flex items-center gap-3"><Toggle on={z.expressAvailable} onChange={(b) => setZ({ ...z, expressAvailable: b })} label="Express" /><span className="text-sm">Express delivery</span>{z.expressAvailable && <input type="number" className="input w-28" value={z.expressFee} onChange={(e) => setZ({ ...z, expressFee: Number(e.target.value) })} aria-label="Express fee" />}</div>
        <div className="flex gap-2"><button onClick={() => setZ(null)} className="btn-outline flex-1">Cancel</button><button onClick={() => { const p = pins.split(/[\s,]+/).filter(Boolean); if (!z.name.trim() || !p.length || p.some((x) => !/^\d{6}$/.test(x))) return toast.error('Enter a name and valid 6-digit pincodes'); upsert('zones', { ...z, pincodes: [...new Set(p)] }); setZ(null); toast.success('Zone saved'); }} className="btn-primary flex-1">Save zone</button></div>
      </div>}</Modal>
      <Modal open={!!sl} onClose={() => setSl(null)} title="Delivery slot">{sl && <div className="space-y-4 p-5">
        <Field label="Label"><input className="input" value={sl.label} onChange={(e) => setSl({ ...sl, label: e.target.value })} placeholder="e.g. 10 AM - 12 PM" /></Field>
        <div className="grid grid-cols-3 gap-3"><Field label="Start"><input type="time" className="input" value={sl.start} onChange={(e) => setSl({ ...sl, start: e.target.value })} /></Field><Field label="End"><input type="time" className="input" value={sl.end} onChange={(e) => setSl({ ...sl, end: e.target.value })} /></Field><Field label="Capacity"><input type="number" className="input" value={sl.capacity} onChange={(e) => setSl({ ...sl, capacity: Number(e.target.value) })} /></Field></div>
        <div className="flex gap-2"><button onClick={() => setSl(null)} className="btn-outline flex-1">Cancel</button><button onClick={() => { if (!sl.label.trim() || sl.end <= sl.start || sl.capacity < 1) return toast.error('Check label, times and capacity'); upsert('slots', sl); setSl(null); toast.success('Slot saved'); }} className="btn-primary flex-1">Save slot</button></div>
      </div>}</Modal>
      <Modal open={!!r} onClose={() => setR(null)} title="Delivery partner">{r && <div className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-3"><Field label="Name"><input className="input" value={r.name} onChange={(e) => setR({ ...r, name: e.target.value })} /></Field><Field label="Phone"><input className="input" value={r.phone} onChange={(e) => setR({ ...r, phone: e.target.value })} /></Field></div>
        <div className="grid grid-cols-2 gap-3"><Field label="Vehicle"><input className="input" value={r.vehicle} onChange={(e) => setR({ ...r, vehicle: e.target.value })} /></Field><Field label="Store"><select className="input" value={r.storeId} onChange={(e) => setR({ ...r, storeId: e.target.value })}>{stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field></div>
        <div className="flex gap-2"><button onClick={() => setR(null)} className="btn-outline flex-1">Cancel</button><button onClick={() => { if (r.name.trim().length < 2 || r.phone.replace(/\D/g, '').length < 10) return toast.error('Enter name and a valid phone'); upsert('riders', r); setR(null); toast.success('Partner saved'); }} className="btn-primary flex-1">Save</button></div>
      </div>}</Modal>
    </div>
  );
}
