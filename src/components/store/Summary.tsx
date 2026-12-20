'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Tag, X, Info } from 'lucide-react';
import { useShop } from '@/store/shop';
import { useDB } from '@/store/db';
import { inr } from '@/lib/format';
import type { useTotals } from '@/store/hooks';
type T = ReturnType<typeof useTotals>;
export function CouponBox({ t }: { t: T }) {
  const setCoupon = useShop((s) => s.setCoupon);
  const coupons = useDB((s) => s.coupons).filter((c) => c.active);
  const [code, setCode] = useState('');
  const [list, setList] = useState(false);
  const apply = (c: string) => { if (!c.trim()) return; setCoupon(c.trim().toUpperCase()); setCode(''); setList(false); };
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 text-sm font-bold"><Tag size={16} className="text-brand-600" />Coupons & offers</div>
      {t.code ? (
        <div className={`mt-3 flex items-center justify-between rounded-xl p-3 text-sm ${t.couponValid ? 'bg-brand-50' : 'bg-red-50'}`}>
          <div><div className="font-mono font-bold">{t.code}</div><div className={`text-xs ${t.couponValid ? 'text-brand-700' : 'text-red-600'}`}>{t.couponValid ? (t.couponDiscount ? `You save ${inr(t.couponDiscount)}` : 'Free delivery applied') : t.couponMsg}</div></div>
          <button onClick={() => { setCoupon(''); toast('Coupon removed'); }} aria-label="Remove coupon" className="p-1 text-ink-3 hover:text-ink"><X size={16} /></button>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); apply(code); }} className="mt-3 flex gap-2"><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Enter coupon code" className="input font-mono uppercase" /><button className="btn-dark">Apply</button></form>
      )}
      <button onClick={() => setList(!list)} className="mt-2 text-xs font-semibold text-brand-700">{list ? 'Hide' : 'View'} available coupons</button>
      {list && <div className="mt-2 space-y-2">{coupons.map((c) => (
        <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-line p-2.5">
          <div className="text-xs"><div className="font-mono text-sm font-bold">{c.code}</div><div className="text-ink-3">{c.description}</div></div>
          <button onClick={() => apply(c.code)} disabled={t.subtotal < c.minOrder} className="btn-outline shrink-0 px-3 py-1.5 text-xs">{t.subtotal < c.minOrder ? `Min ₹${c.minOrder}` : 'Apply'}</button>
        </div>))}</div>}
    </div>
  );
}
export function Bill({ t, express }: { t: T; express?: boolean }) {
  return (
    <div className="card p-4 text-sm">
      <div className="mb-3 font-bold">Bill details</div>
      <div className="space-y-2">
        <Row l="Items total (MRP)" v={inr(t.mrpTotal)} />
        {t.mrpTotal > t.subtotal && <Row l="Product discount" v={`- ${inr(t.mrpTotal - t.subtotal)}`} green />}
        {t.couponDiscount > 0 && <Row l={`Coupon (${t.code})`} v={`- ${inr(t.couponDiscount)}`} green />}
        <Row l={express ? 'Delivery (incl. express)' : 'Delivery fee'} v={t.zone ? (t.deliveryFee ? inr(t.deliveryFee) : 'FREE') : 'Select address'} green={!!t.zone && !t.deliveryFee} />
        <Row l="Handling fee" v={inr(t.handlingFee)} />
        <div className="flex items-center justify-between text-xs text-ink-3"><span className="flex items-center gap-1"><Info size={12} />GST included in item prices</span><span>{inr(t.tax)}</span></div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-dashed border-line pt-3 text-base font-extrabold"><span>To pay</span><span>{inr(t.total)}</span></div>
      {t.savings > 0 && <div className="mt-3 rounded-xl bg-brand-50 px-3 py-2 text-center text-xs font-semibold text-brand-800">🎉 You are saving {inr(t.savings)} on this order</div>}
    </div>
  );
}
function Row({ l, v, green }: { l: string; v: string; green?: boolean }) { return <div className="flex justify-between"><span className="text-ink-2">{l}</span><span className={green ? 'font-semibold text-brand-700' : ''}>{v}</span></div>; }
