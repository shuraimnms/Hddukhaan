'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Bike, Check, ClipboardCheck, Home, Package, PackageCheck, Printer, RefreshCcw, RotateCcw, ShoppingBag, XCircle, Headphones, CreditCard, PartyPopper } from 'lucide-react';
import type { Order } from '@/lib/types';
import { FLOW, fmtDate, fmtDateTime, inr, payLabel, statusLabel, uid } from '@/lib/format';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
import Modal from '@/components/ui/Modal';
import { DemoBadge } from '@/components/ui/misc';

const ICONS = [ShoppingBag, ClipboardCheck, Package, PackageCheck, Bike, Home];
export function Tracker({ o }: { o: Order }) {
  const cancelled = o.status === 'cancelled';
  const idx = FLOW.indexOf(o.status as (typeof FLOW)[number]);
  return (
    <div className="relative">
      <div className="absolute left-0 right-0 top-5 mx-[8%] h-1 rounded-full bg-line" />
      {!cancelled && <motion.div initial={{ width: 0 }} animate={{ width: `${(Math.max(0, idx) / (FLOW.length - 1)) * 84}%` }} transition={{ duration: 0.9, ease: 'easeOut' }} className="absolute left-[8%] top-5 h-1 rounded-full bg-brand-500" />}
      <div className="relative grid grid-cols-6">
        {FLOW.map((s, i) => { const I = ICONS[i]; const done = !cancelled && i <= idx; const cur = !cancelled && i === idx; const ev = o.events.find((e) => e.status === s); return (
          <div key={s} className="flex flex-col items-center text-center">
            <span className={`relative grid h-10 w-10 place-items-center rounded-full border-2 transition ${done ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-ink-4'}`}>
              {cur && o.status !== 'delivered' && <span className="absolute inset-0 animate-ping rounded-full bg-brand-400/40" />}
              {done && !cur ? <Check size={18} /> : <I size={18} />}
            </span>
            <span className={`mt-2 text-[10.5px] font-semibold leading-tight sm:text-xs ${done ? 'text-ink' : 'text-ink-4'}`}>{statusLabel[s]}</span>
            {ev && <span className="hidden text-[10px] text-ink-3 sm:block">{fmtDateTime(ev.at)}</span>}
          </div>); })}
      </div>
      {cancelled && <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700"><XCircle size={18} />This order was cancelled</div>}
    </div>
  );
}
export default function OrderView({ o, celebrate }: { o: Order; celebrate?: boolean }) {
  const router = useRouter();
  const add = useShop((s) => s.add);
  const products = useDB((s) => s.products);
  const rider = useDB((s) => s.riders.find((r) => r.id === o.riderId));
  const store = useDB((s) => s.stores.find((x) => x.id === o.storeId));
  const ret = useDB((s) => s.returns.find((r) => r.orderNo === o.orderNo));
  const [cancel, setCancel] = useState(false);
  const [reason, setReason] = useState('Ordered by mistake');
  const [retOpen, setRetOpen] = useState(false);
  const [retF, setRetF] = useState({ reason: 'Damaged item', details: '', items: o.items.map((i) => i.variantId) });
  const [help, setHelp] = useState(false);
  const [msg, setMsg] = useState('');
  const canCancel = ['placed', 'confirmed'].includes(o.status);
  const reorder = () => {
    let n = 0;
    o.items.forEach((it) => { const p = products.find((x) => x.id === it.productId && x.active); const v = p?.variants.find((x) => x.id === it.variantId); if (p && v && v.stock > 0) { add(p.id, v.id, Math.min(it.qty, v.stock)); n++; } });
    if (n) { toast.success(`${n} item(s) added to cart`); router.push('/cart'); } else toast.error('These items are currently unavailable');
  };
  const retAmount = o.items.filter((i) => retF.items.includes(i.variantId)).reduce((a, i) => a + i.price * i.qty, 0);
  return (
    <div className="space-y-4">
      {celebrate && (
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white">
          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[#C8F169]/30 blur-2xl" />
          <div className="relative flex items-center gap-4">
            <motion.span initial={{ rotate: -20, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', delay: 0.15 }} className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><PartyPopper size={28} /></motion.span>
            <div><div className="text-2xl font-extrabold">Order placed!</div><div className="text-sm text-white/80">Order {o.orderNo} · {o.deliveryType === 'express' ? o.slotLabel : `${fmtDate(o.deliveryDate, { weekday: 'short', day: 'numeric', month: 'short' })}, ${o.slotLabel}`}</div></div>
          </div>
          <p className="relative mt-3 text-xs text-white/70">Demo order: status updates come from the store admin panel. {o.paymentMethod === 'online_demo' ? 'Payment was simulated; no real money was charged.' : 'Pay by cash on delivery.'}</p>
        </motion.div>
      )}
      <div className="card p-5">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div><div className="text-xs text-ink-3">Order {o.orderNo} · {fmtDateTime(o.createdAt)}</div><div className="text-xl font-extrabold">{statusLabel[o.status]}</div><div className="text-sm text-ink-3">{o.status === 'delivered' ? 'Delivered. Thank you for shopping!' : o.status === 'cancelled' ? 'Cancelled' : o.deliveryType === 'express' ? `Express delivery · ${o.slotLabel}` : `Arriving ${fmtDate(o.deliveryDate, { weekday: 'short', day: 'numeric', month: 'short' })}, ${o.slotLabel}`}</div></div>
          <div className="flex items-center gap-2"><DemoBadge /><span className={`badge ${o.deliveryType === 'express' ? 'bg-amber-100 text-amber-800' : 'bg-brand-50 text-brand-700'}`}>{o.deliveryType}</span></div>
        </div>
        <Tracker o={o} />
        {rider && ['out_for_delivery', 'delivered'].includes(o.status) && <div className="mt-5 flex items-center gap-3 rounded-2xl bg-canvas p-3 text-sm"><span className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-brand-700"><Bike size={18} /></span><div><div className="font-semibold">{rider.name} is your delivery partner</div><div className="text-xs text-ink-3">{rider.vehicle} · assigned by the store (demo data)</div></div></div>}
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_320px]">
        <div className="card p-5">
          <div className="mb-3 font-bold">{o.items.length} items</div>
          <div className="divide-y divide-line">{o.items.map((i) => (
            <div key={i.variantId} className="flex items-center gap-3 py-3 text-sm">
              <span className="relative h-14 w-14 shrink-0 rounded-xl bg-canvas"><Image src={i.image} alt="" fill sizes="56px" className="object-contain p-1.5" /></span>
              <div className="min-w-0 flex-1"><div className="line-clamp-1 font-medium">{i.name}</div><div className="text-xs text-ink-3">{i.variantLabel} × {i.qty}</div></div>
              <div className="text-right"><div className="font-semibold">{inr(i.price * i.qty)}</div>{i.mrp > i.price && <div className="text-xs text-ink-4 line-through">{inr(i.mrp * i.qty)}</div>}</div>
            </div>))}</div>
          <div className="mt-4 text-sm font-bold">Order activity</div>
          <ol className="mt-2 space-y-2 border-l-2 border-line pl-4">{[...o.events].reverse().map((e, k) => <li key={k} className="relative text-sm"><span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-500 ring-4 ring-white" /><span className="font-semibold">{statusLabel[e.status] ?? e.status}</span> <span className="text-ink-3">· {fmtDateTime(e.at)} · {e.by}</span><div className="text-xs text-ink-2">{e.note}</div></li>)}</ol>
        </div>
        <div className="space-y-4">
          <div className="card p-5 text-sm">
            <div className="mb-2 font-bold">Payment</div>
            <div className="flex items-start gap-2"><CreditCard size={16} className="mt-0.5 text-brand-600" /><div><div className="font-medium">{o.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online (demo)'}</div><div className="text-xs text-ink-3">{payLabel[o.paymentStatus]}</div></div></div>
            {o.paymentStatus === 'awaiting_demo_payment' && o.status !== 'cancelled' && <Link href={`/checkout/pay/${o.orderNo}`} className="btn-primary mt-3 w-full">Complete demo payment</Link>}
            <div className="mt-4 space-y-1.5 border-t border-line pt-3">
              <div className="flex justify-between"><span className="text-ink-2">Items</span><span>{inr(o.subtotal)}</span></div>
              {o.couponDiscount > 0 && <div className="flex justify-between text-brand-700"><span>Coupon {o.couponCode}</span><span>- {inr(o.couponDiscount)}</span></div>}
              <div className="flex justify-between"><span className="text-ink-2">Delivery</span><span>{o.deliveryFee ? inr(o.deliveryFee) : 'FREE'}</span></div>
              <div className="flex justify-between"><span className="text-ink-2">Handling</span><span>{inr(o.handlingFee)}</span></div>
              <div className="flex justify-between text-xs text-ink-3"><span>GST included</span><span>{inr(o.tax)}</span></div>
              <div className="flex justify-between border-t border-dashed border-line pt-2 text-base font-extrabold"><span>Total</span><span>{inr(o.total)}</span></div>
              {o.discount + o.couponDiscount > 0 && <div className="text-xs font-semibold text-brand-700">You saved {inr(o.discount + o.couponDiscount)}</div>}
            </div>
          </div>
          <div className="card p-5 text-sm"><div className="mb-1 font-bold">Delivery address</div><div className="font-medium">{o.address.name} · {o.address.phone}</div><div className="text-ink-2">{o.address.line1}{o.address.line2 ? `, ${o.address.line2}` : ''}, {o.address.city} {o.address.pincode}</div>{store && <div className="mt-2 text-xs text-ink-3">Fulfilled by {store.name}</div>}</div>
          {ret && <div className="card p-4 text-sm"><div className="font-bold">Return request</div><div className="text-ink-2">{ret.reason} · <span className="font-semibold capitalize">{ret.status}</span> · {inr(ret.amount)}</div></div>}
          <div className="grid grid-cols-2 gap-2">
            <button onClick={reorder} className="btn-outline"><RefreshCcw size={15} />Reorder</button>
            <button onClick={() => window.print()} className="btn-outline"><Printer size={15} />Invoice</button>
            {canCancel && <button onClick={() => setCancel(true)} className="btn-outline col-span-2 text-red-600 hover:border-red-400 hover:text-red-700"><XCircle size={15} />Cancel order</button>}
            {o.status === 'delivered' && !ret && <button onClick={() => setRetOpen(true)} className="btn-outline col-span-2"><RotateCcw size={15} />Return / refund</button>}
            <button onClick={() => setHelp(true)} className="btn-ghost col-span-2"><Headphones size={15} />Need help with this order?</button>
          </div>
        </div>
      </div>
      <Modal open={cancel} onClose={() => setCancel(false)} title="Cancel order?">
        <div className="space-y-3 p-5">
          <p className="text-sm text-ink-2">Tell us why you are cancelling order {o.orderNo}.</p>
          {['Ordered by mistake', 'Delivery slot too late', 'Want to change items', 'Found a better price', 'Other'].map((r) => <label key={r} className="flex items-center gap-2 text-sm"><input type="radio" name="r" className="accent-brand-600" checked={reason === r} onChange={() => setReason(r)} />{r}</label>)}
          {o.paymentStatus === 'demo_simulated' && <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">A refund will be shown as processing. This is a demo, so no real money moves.</p>}
          <div className="flex gap-2 pt-2"><button onClick={() => setCancel(false)} className="btn-outline flex-1">Keep order</button><button onClick={() => { useDB.getState().cancelOrder(o.orderNo, 'Customer', reason); setCancel(false); toast.success('Order cancelled'); }} className="btn-danger flex-1">Cancel order</button></div>
        </div>
      </Modal>
      <Modal open={retOpen} onClose={() => setRetOpen(false)} title="Request a return">
        <div className="space-y-3 p-5">
          <div className="label">Items to return</div>
          {o.items.map((i) => <label key={i.variantId} className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={retF.items.includes(i.variantId)} onChange={() => setRetF((f) => ({ ...f, items: f.items.includes(i.variantId) ? f.items.filter((x) => x !== i.variantId) : [...f.items, i.variantId] }))} />{i.name} ({i.variantLabel}) × {i.qty}</label>)}
          <div><label className="label">Reason</label><select className="input" value={retF.reason} onChange={(e) => setRetF({ ...retF, reason: e.target.value })}>{['Damaged item', 'Wrong item delivered', 'Expired or poor quality', 'Missing item', 'Other'].map((r) => <option key={r}>{r}</option>)}</select></div>
          <div><label className="label">Details</label><textarea className="input min-h-[80px]" value={retF.details} onChange={(e) => setRetF({ ...retF, details: e.target.value })} placeholder="Describe the issue" /></div>
          <div className="text-sm">Refund amount: <b>{inr(retAmount)}</b></div>
          <button disabled={!retF.items.length} onClick={() => { useDB.getState().requestReturn({ orderNo: o.orderNo, userId: o.userId, reason: retF.reason, details: retF.details, amount: retAmount }); setRetOpen(false); toast.success('Return request submitted'); }} className="btn-primary w-full">Submit return request</button>
        </div>
      </Modal>
      <Modal open={help} onClose={() => setHelp(false)} title="Contact support">
        <div className="space-y-3 p-5">
          <p className="text-sm text-ink-2">Our team replies within 30 minutes (demo).</p>
          <textarea className="input min-h-[100px]" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="How can we help with this order?" />
          <button disabled={msg.trim().length < 5} onClick={() => { useDB.getState().upsert('tickets', { id: uid('t'), userId: o.userId, orderNo: o.orderNo, subject: `Help with order ${o.orderNo}`, message: msg.trim(), status: 'open', at: new Date().toISOString() }); setHelp(false); setMsg(''); toast.success('Support ticket created'); }} className="btn-primary w-full">Send to support</button>
        </div>
      </Modal>
    </div>
  );
}
