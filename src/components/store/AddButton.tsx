'use client';
import { Minus, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import { useShop } from '@/store/shop';
import type { Product } from '@/lib/types';
export default function AddButton({ product, variantId, size = 'sm', full = false }: { product: Product; variantId: string; size?: 'sm' | 'lg'; full?: boolean }) {
  const qty = useShop((s) => s.cart.find((c) => c.productId === product.id && c.variantId === variantId)?.qty ?? 0);
  const hydrated = useShop((s) => s.hydrated);
  const add = useShop((s) => s.add);
  const setQty = useShop((s) => s.setQty);
  const v = product.variants.find((x) => x.id === variantId) ?? product.variants[0];
  const out = v.stock <= 0;
  const h = size === 'lg' ? 'h-12 text-base' : 'h-9 text-sm';
  const w = full ? 'w-full' : size === 'lg' ? 'w-44' : 'w-[84px]';
  if (out) return <button disabled className={`${h} ${w} rounded-xl border border-line bg-canvas font-semibold text-ink-4`}>Out of stock</button>;
  const inc = () => {
    if (qty >= v.stock) return toast.error(`Only ${v.stock} left in stock`);
    if (qty === 0) toast.success(`${product.name} added to cart`, { description: v.label, duration: 1600 });
    add(product.id, v.id);
  };
  return (
    <div className={`${h} ${w} relative`} onClick={(e) => e.preventDefault()}>
      <AnimatePresence initial={false} mode="popLayout">
        {!hydrated || qty === 0 ? (
          <motion.button key="add" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); inc(); }}
            className={`absolute inset-0 rounded-xl border-[1.5px] border-brand-600 bg-brand-50 font-bold text-brand-700 transition hover:bg-brand-600 hover:text-white`}>
            ADD
          </motion.button>
        ) : (
          <motion.div key="step" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 flex items-center justify-between rounded-xl bg-brand-600 px-1 font-bold text-white shadow-sm">
            <button aria-label="Decrease" className="grid h-full w-8 place-items-center" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQty(product.id, v.id, qty - 1); }}><Minus size={16} strokeWidth={3} /></button>
            <motion.span key={qty} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{qty}</motion.span>
            <button aria-label="Increase" className="grid h-full w-8 place-items-center" onClick={(e) => { e.preventDefault(); e.stopPropagation(); inc(); }}><Plus size={16} strokeWidth={3} /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
