'use client';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Banknote, Check, CreditCard, MapPin, Plus, ShieldCheck, Smartphone, Zap, Clock, Landmark, User } from 'lucide-react';
import RequireAuth from '@/components/store/RequireAuth';
import AddressForm from '@/components/store/AddressForm';
import { Bill, CouponBox } from '@/components/store/Summary';
import Modal from '@/components/ui/Modal';
import { DemoBadge, Empty } from '@/components/ui/misc';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
import { useMe, useTotals } from '@/store/hooks';
import { lineInfo } from '@/lib/pricing';
import { inr, localISO } from '@/lib/format';

function Step({ n, title, done, children, icon: I }: { n: number; title: string; done?: boolean; children: React.ReactNode; icon: React.ElementType }) {
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-center gap-3"><span className={`grid h-8 w-8 place-items-center rounded-full text-sm font-bold ${done ? 'bg-brand-600 text-white' : 'bg-canvas text-ink-2'}`}>{done ? <Check size={16} /> : n}</span><h2 className="flex items-center gap-2 text-lg font-bold"><I size={18} className="text-brand-600" />{title}</h2></div>
      {children}
    </section>
  );
}
function Inner() {
  const me = useMe()!;
  const router = useRouter();
  const addresses = useDB((s) => s.addresses).filter((a) => a.userId === me.id);
  const slots = useDB((s) => s.slots).filter((s) => s.active);
  const orders = useDB((s) => s.orders);
  const setLocation = useShop((s) => s.setLocation);
  const clearCart = useShop((s) => s.clearCart);
  const [contact, setContact] = useState({ name: me.name, phone: me.phone, email: me.email });
  const [addrId, setAddrId] = useState(addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? '');
  const [adding, setAdding] = useState(false);
  const [express, setExpress] = useState(false);
  const [day, setDay] = useState(0);
  const [slotId, setSlotId] = useState('');
  const [pay, setPay] = useState<'cod' | 'online_demo'>('cod');
  const [method, setMethod] = useState('UPI');
  const [placing, setPlacing] = useState(false);
  const addr = addresses.find((a) => a.id === addrId);
  const t = useTotals({ express, pincode: addr?.pincode });
  useEffect(() => { if (addr && t.zone) setLocation(addr.pincode, `${t.zone.name}`); }, [addr?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (t.zone && !t.zone.expressAvailable) setExpress(false); }, [t.zone]);
  const days = useMemo(() => [0, 1, 2].map((d) => { const x = new Date(); x.setDate(x.getDate() + d); return x; }), []);
  const now = new Date();
  const slotOk = (start: string, cap: number, id: string) => {
    if (day === 0) { const [h, m] = start.split(':').map(Number); if (h * 60 + m < now.getHours() * 60 + now.getMinutes() + 45) return false; }
    const date = localISO(days[day]);
    return orders.filter((o) => o.slotId === id && o.deliveryDate === date && o.status !== 'cancelled').length < cap;
  };
  useEffect(() => { if (slotId && !slotOk(slots.find((s) => s.id === slotId)?.start ?? '00:00', 999, slotId)) setSlotId(''); }, [day]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!t.lines.length) return <div className="container-x py-8"><div className="card"><Empty title="Nothing to check out" text="Your cart is empty." cta="Start shopping" href="/" /></div></div>;
  const contactOk = contact.name.trim().length > 1 && /^[6-9]\d{9}$/.test(contact.phone) && /^\S+@\S+\.\S+$/.test(contact.email);
  const deliveryOk = express ? !!t.zone?.expressAvailable : !!slotId;
  const stockOk = t.lines.every((l) => lineInfo(l).v.stock >= l.qty);
  const ready = contactOk && !!addr && !!t.zone && deliveryOk && stockOk;
  const place = async () => {
    if (!ready || !addr || !t.zone) return toast.error('Please complete all steps');
    setPlacing(true);
    await new Promise((r) => setTimeout(r, 900));
    const slot = slots.find((s) => s.id === slotId);
    const { id: _i, userId: _u, isDefault: _d, ...address } = addr; // eslint-disable-line @typescript-eslint/no-unused-vars
    const order = useDB.getState().placeOrder({
      userId: me.id, storeId: t.zone.storeId, zoneId: t.zone.id, customerName: contact.name, customerPhone: contact.phone, customerEmail: contact.email,
      items: t.lines.map((l) => { const { v } = lineInfo(l); return { productId: l.product.id, variantId: v.id, name: l.product.name, variantLabel: v.label, image: l.product.images[0], price: v.price, mrp: v.mrp, qty: l.qty, gst: l.product.gst }; }),
      subtotal: t.subtotal, mrpTotal: t.mrpTotal, discount: t.mrpTotal - t.subtotal, couponCode: t.couponValid ? t.code : undefined, couponDiscount: t.couponDiscount, deliveryFee: t.deliveryFee, handlingFee: t.handlingFee, tax: t.tax, total: t.total,
      paymentMethod: pay, paymentStatus: pay === 'cod' ? 'cod_pending' : 'awaiting_demo_payment', deliveryType: express ? 'express' : 'standard', slotId: express ? undefined : slotId,
      slotLabel: express ? `Express, in ~${t.zone.etaMins} mins` : slot?.label ?? '', deliveryDate: localISO(days[express ? 0 : day]), address,
      notes: pay === 'online_demo' ? `Demo method: ${method}` : undefined,
    });
    clearCart();
    if (pay === 'online_demo') router.push(`/checkout/pay/${order.orderNo}?m=${encodeURIComponent(method)}`);
    else { toast.success('Order placed successfully!'); router.push(`/order/${order.orderNo}?placed=1`); }
  };
  return (
    <div className="container-x py-6">
      <div className="mb-5 flex items-center gap-3"><h1 className="text-2xl font-extrabold">Checkout</h1><DemoBadge /></div>
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Step n={1} title="Contact details" done={contactOk} icon={User}>
            <div className="grid gap-3 sm:grid-cols-3">
              <div><label className="label">Name</label><input className="input" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /></div>
              <div><label className="label">Mobile number</label><input className="input" inputMode="numeric" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} />{contact.phone && !/^[6-9]\d{9}$/.test(contact.phone) && <p className="mt-1 text-xs text-red-600">Enter a valid 10-digit mobile</p>}</div>
              <div><label className="label">Email</label><input className="input" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></div>
            </div>
          </Step>
          <Step n={2} title="Delivery address" done={!!addr && !!t.zone} icon={MapPin}>
            <div className="grid gap-3 sm:grid-cols-2">
              {addresses.map((a) => { const ok = useDB.getState().zones.some((z) => z.active && z.pincodes.includes(a.pincode)); return (
                <button key={a.id} onClick={() => setAddrId(a.id)} className={`rounded-2xl border-2 p-4 text-left text-sm transition ${a.id === addrId ? 'border-brand-600 bg-brand-50/60' : 'border-line hover:border-brand-300'}`}>
                  <div className="flex items-center justify-between"><span className="badge bg-white text-ink ring-1 ring-line">{a.label}</span>{a.id === addrId && <Check size={16} className="text-brand-600" />}</div>
                  <div className="mt-2 font-semibold">{a.name} · {a.phone}</div>
                  <div className="text-ink-2">{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city} {a.pincode}</div>
                  {!ok && <div className="mt-1 text-xs font-semibold text-red-600">Not serviceable</div>}
                </button>); })}
              <button onClick={() => setAdding(true)} className="grid min-h-[120px] place-items-center rounded-2xl border-2 border-dashed border-line text-sm font-semibold text-brand-700 hover:border-brand-400"><span className="flex items-center gap-1"><Plus size={16} />Add new address</span></button>
            </div>
          </Step>
          <Step n={3} title="Delivery slot" done={deliveryOk} icon={Clock}>
            {!t.zone ? <p className="text-sm text-ink-3">Select a serviceable address first.</p> : (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button onClick={() => setExpress(false)} className={`rounded-2xl border-2 p-4 text-left ${!express ? 'border-brand-600 bg-brand-50/60' : 'border-line'}`}><div className="font-bold">Standard delivery</div><div className="text-xs text-ink-3">Choose a slot · {t.zone.baseFee ? `₹${t.zone.baseFee}, free above ₹${t.zone.freeAbove}` : 'Free'}</div></button>
                  <button disabled={!t.zone.expressAvailable} onClick={() => setExpress(true)} className={`rounded-2xl border-2 p-4 text-left disabled:opacity-50 ${express ? 'border-amber-500 bg-amber-50' : 'border-line'}`}><div className="flex items-center gap-1 font-bold"><Zap size={16} className="text-amber-500" />Express in ~{t.zone.etaMins} mins</div><div className="text-xs text-ink-3">{t.zone.expressAvailable ? `+₹${t.zone.expressFee} express fee` : 'Not available in this area'}</div></button>
                </div>
                {!express && (
                  <div className="mt-4">
                    <div className="flex gap-2">{days.map((d, i) => <button key={i} onClick={() => setDay(i)} className={`chip px-4 py-2 ${day === i ? 'chip-active' : ''}`}>{i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</button>)}</div>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{slots.map((s) => { const ok = slotOk(s.start, s.capacity, s.id); return <button key={s.id} disabled={!ok} onClick={() => setSlotId(s.id)} className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:bg-canvas disabled:text-ink-4 disabled:line-through ${slotId === s.id ? 'border-brand-600 bg-brand-600 text-white' : 'border-line hover:border-brand-400'}`}>{s.label}</button>; })}</div>
                  </div>
                )}
              </>
            )}
          </Step>
          <Step n={4} title="Payment" done icon={CreditCard}>
            <div className="grid gap-3 sm:grid-cols-2">
              <button onClick={() => setPay('cod')} className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left ${pay === 'cod' ? 'border-brand-600 bg-brand-50/60' : 'border-line'}`}><Banknote className="text-brand-600" /><div><div className="font-bold">Cash on Delivery</div><div className="text-xs text-ink-3">Pay by cash or UPI when your order arrives</div></div></button>
              <button onClick={() => setPay('online_demo')} className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left ${pay === 'online_demo' ? 'border-brand-600 bg-brand-50/60' : 'border-line'}`}><ShieldCheck className="text-brand-600" /><div><div className="flex items-center gap-2 font-bold">Pay online <DemoBadge /></div><div className="text-xs text-ink-3">UPI, cards, netbanking. Simulated in this demo, no real money is charged.</div></div></button>
            </div>
            {pay === 'online_demo' && (
              <div className="mt-3 flex flex-wrap gap-2">{[{ k: 'UPI', i: Smartphone }, { k: 'Card', i: CreditCard }, { k: 'Netbanking', i: Landmark }].map(({ k, i: I }) => <button key={k} onClick={() => setMethod(k)} className={`chip px-4 py-2 ${method === k ? 'chip-active' : ''}`}><I size={14} />{k}</button>)}</div>
            )}
          </Step>
        </div>
        <div className="space-y-4 lg:sticky lg:top-[150px] lg:self-start">
          <div className="card p-4">
            <div className="mb-3 font-bold">Order summary ({t.lines.reduce((a, l) => a + l.qty, 0)} items)</div>
            <div className="max-h-56 space-y-3 overflow-y-auto pr-1">{t.lines.map((l) => { const { v } = lineInfo(l); return <div key={v.id} className="flex items-center gap-3 text-sm"><span className="relative h-11 w-11 shrink-0 rounded-lg bg-canvas"><Image src={l.product.images[0]} alt="" fill sizes="44px" className="object-contain p-1" /></span><span className="min-w-0 flex-1"><span className="line-clamp-1">{l.product.name}</span><span className="text-xs text-ink-3">{v.label} × {l.qty}</span></span><span className="font-semibold">{inr(v.price * l.qty)}</span></div>; })}</div>
          </div>
          <CouponBox t={t} />
          <Bill t={t} express={express} />
          <button disabled={!ready || placing} onClick={place} className="btn-primary h-14 w-full text-base">{placing ? 'Placing your order...' : pay === 'cod' ? `Place order · ${inr(t.total)}` : `Continue to demo payment · ${inr(t.total)}`}</button>
          {!ready && <p className="text-center text-xs text-ink-3">{!contactOk ? 'Check your contact details' : !addr ? 'Add a delivery address' : !t.zone ? 'Selected address is not serviceable' : !deliveryOk ? 'Choose a delivery slot' : !stockOk ? 'Some items are out of stock' : ''}</p>}
          <p className="text-center text-[11px] text-ink-4">By placing this order you agree to HD Dukaan&apos;s demo terms. No real order or payment is created.</p>
        </div>
      </div>
      <Modal open={adding} onClose={() => setAdding(false)} title="Add delivery address"><div className="p-5"><AddressForm userId={me.id} onSaved={(a) => { setAddrId(a.id); setAdding(false); }} onCancel={() => setAdding(false)} /></div></Modal>
    </div>
  );
}
export default function CheckoutPage() { return <RequireAuth><Inner /></RequireAuth>; }
