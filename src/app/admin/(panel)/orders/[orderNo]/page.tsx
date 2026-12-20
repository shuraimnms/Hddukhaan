'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { ChevronLeft, Printer, Bike, Phone, MapPin } from 'lucide-react';
import { PageHead, StatusBadge } from '@/components/admin/ui';
import { Tracker } from '@/components/store/OrderView';
import Modal from '@/components/ui/Modal';
import { useDB } from '@/store/db';
import { FLOW, fmtDateTime, inr, payLabel, statusLabel } from '@/lib/format';
import type { OrderStatus } from '@/lib/types';
export default function AdminOrder() {
  const { orderNo } = useParams<{ orderNo: string }>();
  const o = useDB((s) => s.orders.find((x) => x.orderNo === orderNo));
  const riders = useDB((s) => s.riders).filter((r) => r.active && r.storeId === o?.storeId);
  const store = useDB((s) => s.stores.find((x) => x.id === o?.storeId));
  const [note, setNote] = useState('');
  const [cancel, setCancel] = useState(false);
  if (!o) return <div className="card p-10 text-center">Order not found. <Link href="/admin/orders" className="font-semibold text-brand-700">Back to orders</Link></div>;
  const idx = FLOW.indexOf(o.status as (typeof FLOW)[number]);
  const set = (s: OrderStatus) => { if (s === 'out_for_delivery' && !o.riderId) return toast.error('Assign a delivery partner first'); useDB.getState().setOrderStatus(o.orderNo, s, note || undefined); setNote(''); toast.success(`Status updated to ${statusLabel[s]}`); };
  return (
    <div>
      <Link href="/admin/orders" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-ink-3 hover:text-ink"><ChevronLeft size={16} />All orders</Link>
      <PageHead title={`Order ${o.orderNo}`} sub={`${fmtDateTime(o.createdAt)} · ${store?.name ?? ''}`}><StatusBadge s={o.status} /><button onClick={() => window.print()} className="btn-outline"><Printer size={16} />Print</button></PageHead>
      <div className="card mb-4 p-5"><Tracker o={o} /></div>
      <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="mb-3 font-bold">Update status</h2>
            {o.status === 'cancelled' || o.status === 'delivered' ? <p className="text-sm text-ink-3">This order is {statusLabel[o.status].toLowerCase()}. No further status changes.</p> : (
              <>
                <div className="flex flex-wrap gap-2">{FLOW.map((s, i) => <button key={s} disabled={i <= idx} onClick={() => set(s)} className={`rounded-xl border px-3 py-2 text-sm font-semibold transition disabled:opacity-40 ${i === idx + 1 ? 'border-brand-600 bg-brand-600 text-white hover:bg-brand-700' : 'border-line hover:border-brand-400'}`}>{statusLabel[s]}</button>)}</div>
                <input className="input mt-3" placeholder="Optional note for the customer (shown in their order activity)" value={note} onChange={(e) => setNote(e.target.value)} />
                <button onClick={() => setCancel(true)} className="mt-3 text-sm font-semibold text-red-600">Cancel this order</button>
              </>
            )}
          </div>
          <div className="card p-5">
            <h2 className="mb-3 font-bold">Items ({o.items.length})</h2>
            <div className="divide-y divide-line">{o.items.map((i) => <div key={i.variantId} className="flex items-center gap-3 py-2.5 text-sm"><span className="relative h-12 w-12 shrink-0 rounded-xl bg-canvas"><Image src={i.image} alt="" fill sizes="48px" className="object-contain p-1" /></span><div className="flex-1"><div className="font-medium">{i.name}</div><div className="text-xs text-ink-3">{i.variantLabel} · {inr(i.price)} × {i.qty} · GST {i.gst}%</div></div><div className="font-semibold">{inr(i.price * i.qty)}</div></div>)}</div>
            <div className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{inr(o.subtotal)}</span></div>
              {o.couponDiscount > 0 && <div className="flex justify-between text-brand-700"><span>Coupon {o.couponCode}</span><span>- {inr(o.couponDiscount)}</span></div>}
              <div className="flex justify-between"><span>Delivery</span><span>{inr(o.deliveryFee)}</span></div><div className="flex justify-between"><span>Handling</span><span>{inr(o.handlingFee)}</span></div>
              <div className="flex justify-between text-xs text-ink-3"><span>GST included</span><span>{inr(o.tax)}</span></div>
              <div className="flex justify-between text-base font-extrabold"><span>Total</span><span>{inr(o.total)}</span></div>
            </div>
          </div>
          <div className="card p-5"><h2 className="mb-3 font-bold">Activity</h2><ol className="space-y-2 border-l-2 border-line pl-4">{[...o.events].reverse().map((e, k) => <li key={k} className="relative text-sm"><span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-500 ring-4 ring-white" /><b>{statusLabel[e.status] ?? e.status}</b> <span className="text-ink-3">· {fmtDateTime(e.at)} · {e.by}</span><div className="text-xs text-ink-2">{e.note}</div></li>)}</ol></div>
        </div>
        <div className="space-y-4">
          <div className="card p-5 text-sm"><h2 className="mb-2 font-bold">Customer</h2><div className="font-semibold">{o.customerName}</div><div className="flex items-center gap-1.5 text-ink-2"><Phone size={13} />{o.customerPhone}</div><div className="text-ink-2">{o.customerEmail}</div><div className="mt-3 flex items-start gap-1.5 text-ink-2"><MapPin size={14} className="mt-0.5 shrink-0" />{o.address.line1}{o.address.line2 ? `, ${o.address.line2}` : ''}, {o.address.city} {o.address.pincode}</div></div>
          <div className="card p-5 text-sm"><h2 className="mb-2 font-bold">Delivery</h2><div>{o.deliveryType === 'express' ? 'Express' : 'Standard'} · {o.deliveryDate} · {o.slotLabel}</div>
            <label className="label mt-3">Delivery partner</label>
            <select className="input" value={o.riderId ?? ''} disabled={['delivered', 'cancelled'].includes(o.status)} onChange={(e) => { const r = riders.find((x) => x.id === e.target.value); useDB.getState().patchOrder(o.orderNo, { riderId: e.target.value || undefined }); if (r) { useDB.getState().addOrderEvent(o.orderNo, { status: o.status, note: `Delivery partner ${r.name} assigned`, by: 'Store admin' }); toast.success(`${r.name} assigned`); } }}><option value="">Not assigned</option>{riders.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.vehicle.split(' (')[1]?.replace(')', '') ?? r.vehicle})</option>)}</select>
            {o.riderId && <div className="mt-2 flex items-center gap-2 text-xs text-ink-3"><Bike size={14} />{riders.find((r) => r.id === o.riderId)?.phone}</div>}
          </div>
          <div className="card p-5 text-sm"><h2 className="mb-2 font-bold">Payment</h2><div>{o.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online (demo)'}</div><div className="text-xs text-ink-3">{payLabel[o.paymentStatus]}</div>
            {o.paymentStatus === 'cod_pending' && o.status !== 'cancelled' && <button onClick={() => { useDB.getState().patchOrder(o.orderNo, { paymentStatus: 'cod_collected' }); useDB.getState().addOrderEvent(o.orderNo, { status: 'payment', note: 'Cash collected by delivery partner', by: 'Store admin' }); toast.success('Marked cash collected'); }} className="btn-outline mt-3 w-full">Mark cash collected</button>}
            {o.paymentStatus === 'refund_processing' && <button onClick={() => { useDB.getState().patchOrder(o.orderNo, { paymentStatus: 'refunded' }); useDB.getState().addOrderEvent(o.orderNo, { status: 'refunded', note: 'Refund marked complete (demo, no real money moved)', by: 'Store admin' }); toast.success('Refund marked complete'); }} className="btn-outline mt-3 w-full">Mark refund complete</button>}
          </div>
        </div>
      </div>
      <Modal open={cancel} onClose={() => setCancel(false)} title={`Cancel ${o.orderNo}?`}><div className="space-y-3 p-5"><p className="text-sm text-ink-2">Stock will be returned to inventory and the customer will be notified.{o.paymentStatus === 'demo_simulated' ? ' The demo payment will show as refund processing.' : ''}</p><div className="flex gap-2"><button onClick={() => setCancel(false)} className="btn-outline flex-1">Keep</button><button onClick={() => { useDB.getState().cancelOrder(o.orderNo, 'Store admin', note || 'Cancelled by store'); setCancel(false); toast.success('Order cancelled'); }} className="btn-danger flex-1">Cancel order</button></div></div></Modal>
    </div>
  );
}
