'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Trash2, Truck } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { Empty } from '@/components/ui/misc';
import { useShop } from '@/store/shop';
import { useTotals } from '@/store/hooks';
import { lineInfo } from '@/lib/pricing';
import { inr } from '@/lib/format';
import AddButton from './AddButton';
export default function CartDrawer() {
  const open = useShop((s) => s.cartOpen);
  const setOpen = useShop((s) => s.setCartOpen);
  const setQty = useShop((s) => s.setQty);
  const router = useRouter();
  const t = useTotals();
  const left = t.freeAbove ? t.freeAbove - (t.subtotal - t.couponDiscount) : 0;
  return (
    <Modal open={open} onClose={() => setOpen(false)} side title={`My cart (${t.lines.reduce((a, l) => a + l.qty, 0)})`}>
      {!t.lines.length ? (
        <Empty title="Your cart is empty" text="Add fresh groceries and daily essentials. They reach you in minutes." cta="Start shopping" href="/" />
      ) : (
        <>
          <div className="flex-1 overflow-y-auto bg-canvas p-4">
            {t.zone && (
              <div className="card mb-3 p-3">
                <div className="flex items-center gap-2 text-sm font-semibold"><Truck size={16} className="text-brand-600" />{left > 0 ? <>Add {inr(left)} more for <span className="text-brand-700">free delivery</span></> : <span className="text-brand-700">Yay! You get free delivery</span>}</div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-brand-100"><div className="h-full rounded-full bg-brand-500 transition-all duration-500" style={{ width: `${Math.min(100, ((t.subtotal - t.couponDiscount) / (t.freeAbove || 1)) * 100)}%` }} /></div>
              </div>
            )}
            <div className="card divide-y divide-line">
              {t.lines.map((l) => { const { v } = lineInfo(l); return (
                <div key={l.variantId} className="flex gap-3 p-3">
                  <Link href={`/p/${l.product.slug}`} onClick={() => setOpen(false)} className="relative h-16 w-16 shrink-0 rounded-xl bg-canvas"><Image src={l.product.images[0]} alt="" fill sizes="64px" className="object-contain p-1.5" /></Link>
                  <div className="min-w-0 flex-1">
                    <div className="line-clamp-2 text-sm font-medium">{l.product.name}</div>
                    <div className="text-xs text-ink-3">{v.label}</div>
                    <div className="mt-1 flex items-center justify-between"><span className="text-sm font-bold">{inr(v.price * l.qty)} {v.mrp > v.price && <span className="text-xs font-normal text-ink-4 line-through">{inr(v.mrp * l.qty)}</span>}</span><AddButton product={l.product} variantId={v.id} /></div>
                  </div>
                  <button onClick={() => setQty(l.product.id, v.id, 0)} className="self-start p-1 text-ink-4 hover:text-red-600" aria-label="Remove"><Trash2 size={15} /></button>
                </div>); })}
            </div>
            <div className="card mt-3 space-y-1.5 p-4 text-sm">
              <div className="flex justify-between"><span className="text-ink-2">Items total</span><span>{inr(t.subtotal)}</span></div>
              <div className="flex justify-between text-brand-700"><span>You save</span><span>{inr(t.mrpTotal - t.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-ink-2">Delivery</span><span>{t.zone ? (t.deliveryFee ? inr(t.deliveryFee) : 'FREE') : '-'}</span></div>
              <div className="flex justify-between"><span className="text-ink-2">Handling fee</span><span>{inr(t.handlingFee)}</span></div>
            </div>
          </div>
          <div className="border-t border-line bg-white p-4 pb-safe">
            <button onClick={() => { setOpen(false); router.push('/cart'); }} className="btn-primary h-12 w-full justify-between px-5 text-base">
              <span className="text-left leading-tight"><span className="block">{inr(t.total)}</span><span className="block text-[11px] font-medium opacity-80">TOTAL</span></span>
              <span className="flex items-center gap-2">Proceed <ShoppingBag size={18} /></span>
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
