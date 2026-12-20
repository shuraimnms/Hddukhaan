'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ShieldCheck, Truck } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { Price, Stars } from '@/components/ui/misc';
import type { Product } from '@/lib/types';
import { pct } from '@/lib/format';
import { firstVariant } from '@/lib/catalog';
import { useDB } from '@/store/db';
import AddButton from './AddButton';
import WishButton from './WishButton';

export default function QuickView({ p, open, onClose }: { p: Product; open: boolean; onClose: () => void }) {
  const cat = useDB((s) => s.categories.find((c) => c.id === p.categoryId));
  const [vid, setVid] = useState(firstVariant(p).id);
  const [img, setImg] = useState(0);
  const v = p.variants.find((x) => x.id === vid) ?? p.variants[0];
  return (
    <Modal open={open} onClose={onClose} wide>
      <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-7">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl" style={{ background: cat?.bg }}>
            <Image src={p.images[img]} alt={p.name} fill sizes="400px" className="object-contain p-6" />
            <WishButton id={p.id} className="absolute right-3 top-3" />
          </div>
          <div className="mt-3 flex gap-2">
            {p.images.map((s, i) => (
              <button key={s} onClick={() => setImg(i)} className={`relative h-16 w-16 overflow-hidden rounded-xl border-2 ${i === img ? 'border-brand-600' : 'border-transparent'}`} style={{ background: cat?.bg }}>
                <Image src={s} alt="" fill sizes="64px" className="object-contain p-1.5" />
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col">
          <div className="text-xs font-semibold uppercase tracking-wider text-brand-700">{p.brand}</div>
          <h2 className="mt-1 text-2xl font-bold leading-tight">{p.name}</h2>
          <div className="mt-2"><Stars value={p.rating} count={p.ratingCount} /></div>
          <div className="mt-4 flex flex-wrap gap-2">
            {p.variants.map((x) => (
              <button key={x.id} onClick={() => setVid(x.id)} className={`rounded-xl border px-3 py-2 text-left text-xs ${x.id === vid ? 'border-brand-600 bg-brand-50' : 'border-line'}`}>
                <div className="font-semibold">{x.label}</div><div className="text-ink-3">₹{x.price}</div>
              </button>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3"><Price price={v.price} mrp={v.mrp} big />{pct(v.mrp, v.price) > 0 && <span className="badge bg-brand-100 text-brand-800">{pct(v.mrp, v.price)}% off</span>}</div>
          <div className="text-xs text-ink-3">Inclusive of all taxes</div>
          <p className="mt-4 line-clamp-3 text-sm text-ink-2">{p.description}</p>
          <div className="mt-5 flex items-center gap-3"><AddButton product={p} variantId={v.id} size="lg" /><Link href={`/p/${p.slug}`} onClick={onClose} className="btn-outline h-12">View full details</Link></div>
          <div className="mt-5 grid grid-cols-2 gap-2 text-xs text-ink-2">
            <div className="flex items-center gap-2 rounded-xl bg-canvas p-2.5"><Truck size={16} className="text-brand-600" />Delivery in 20-40 mins</div>
            <div className="flex items-center gap-2 rounded-xl bg-canvas p-2.5"><ShieldCheck size={16} className="text-brand-600" />Quality guaranteed</div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
