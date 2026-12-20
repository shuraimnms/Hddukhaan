'use client';
import { Suspense, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Lock, ShieldAlert, Smartphone, CreditCard, Landmark, Loader2 } from 'lucide-react';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
import { inr } from '@/lib/format';
import { LogoMark } from '@/components/ui/Logo';
import { Empty } from '@/components/ui/misc';

function Inner() {
  const { orderNo } = useParams<{ orderNo: string }>();
  const sp = useSearchParams();
  const router = useRouter();
  const hydrated = useShop((s) => s.hydrated);
  const userId = useShop((s) => s.userId);
  const o = useDB((s) => s.orders.find((x) => x.orderNo === orderNo));
  const [m, setM] = useState(sp.get('m') || 'UPI');
  const [busy, setBusy] = useState<'' | 'ok' | 'fail'>('');
  if (!hydrated) return <div className="container-x py-16"><div className="skeleton mx-auto h-80 max-w-md" /></div>;
  if (!o || o.userId !== userId) return <div className="container-x py-10"><Empty title="Payment session not found" cta="Go to my orders" href="/account/orders" /></div>;
  if (o.paymentStatus !== 'awaiting_demo_payment') return <div className="container-x py-10"><Empty title="Nothing to pay for this order" text="This order's demo payment is already handled." cta="View order" href={`/order/${o.orderNo}`} /></div>;
  const simulate = async (ok: boolean) => {
    setBusy(ok ? 'ok' : 'fail');
    await new Promise((r) => setTimeout(r, 1600));
    const db = useDB.getState();
    if (ok) {
      db.patchOrder(o.orderNo, { paymentStatus: 'demo_simulated' });
      db.addOrderEvent(o.orderNo, { status: 'payment', note: `Demo payment simulated via ${m}. No real money was charged.`, by: 'Demo gateway' });
      toast.success('Demo payment simulated successfully');
      router.replace(`/order/${o.orderNo}?placed=1`);
    } else {
      db.addOrderEvent(o.orderNo, { status: 'payment', note: `Demo payment attempt via ${m} failed (simulated).`, by: 'Demo gateway' });
      toast.error('Demo payment failed. You can retry or switch to Cash on Delivery.');
      setBusy('');
    }
  };
  const toCod = () => { const db = useDB.getState(); db.patchOrder(o.orderNo, { paymentMethod: 'cod', paymentStatus: 'cod_pending' }); db.addOrderEvent(o.orderNo, { status: 'payment', note: 'Payment method changed to Cash on Delivery', by: 'Customer' }); router.replace(`/order/${o.orderNo}?placed=1`); };
  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-10">
      <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-md overflow-hidden rounded-[28px] bg-white shadow-lift">
        <div className="bg-ink p-5 text-white">
          <div className="flex items-center justify-between"><div className="flex items-center gap-2"><LogoMark className="h-8 w-8" /><span className="font-bold">HD Dukaan Pay</span></div><span className="flex items-center gap-1 text-xs text-white/60"><Lock size={12} />Demo gateway</span></div>
          <div className="mt-5 text-xs text-white/60">Order {o.orderNo}</div>
          <div className="font-display text-3xl font-extrabold">{inr(o.total)}</div>
        </div>
        <div className="flex items-start gap-2 bg-amber-50 px-5 py-3 text-xs text-amber-900"><ShieldAlert size={16} className="mt-0.5 shrink-0" />This is a simulated payment screen for the demo. No real payment provider is connected and no money will be charged.</div>
        <div className="p-5">
          <div className="label">Choose a method</div>
          <div className="space-y-2">{[{ k: 'UPI', i: Smartphone, s: 'Google Pay, PhonePe, Paytm, any UPI app' }, { k: 'Card', i: CreditCard, s: 'Visa, Mastercard, RuPay' }, { k: 'Netbanking', i: Landmark, s: 'All major Indian banks' }].map(({ k, i: I, s }) => (
            <button key={k} onClick={() => setM(k)} className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-left ${m === k ? 'border-brand-600 bg-brand-50/60' : 'border-line'}`}><I className="text-brand-600" size={20} /><span><span className="block text-sm font-bold">{k}</span><span className="text-xs text-ink-3">{s}</span></span></button>
          ))}</div>
          <button disabled={!!busy} onClick={() => simulate(true)} className="btn-primary mt-5 h-12 w-full text-base">{busy === 'ok' ? <><Loader2 className="animate-spin" size={18} />Simulating payment...</> : `Simulate successful payment`}</button>
          <button disabled={!!busy} onClick={() => simulate(false)} className="btn-outline mt-2 w-full">{busy === 'fail' ? <><Loader2 className="animate-spin" size={16} />Simulating...</> : 'Simulate a failed payment'}</button>
          <div className="mt-4 flex items-center justify-between text-xs"><button onClick={toCod} className="font-semibold text-brand-700">Pay with Cash on Delivery instead</button><Link href={`/order/${o.orderNo}`} className="text-ink-3">Pay later</Link></div>
        </div>
      </motion.div>
    </div>
  );
}
export default function PayPage() { return <Suspense><Inner /></Suspense>; }
