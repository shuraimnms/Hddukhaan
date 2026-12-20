'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import RequireAuth from '@/components/store/RequireAuth';
import { Empty } from '@/components/ui/misc';
import { useMe } from '@/store/hooks';
import { useDB } from '@/store/db';
import { fmtDateTime, inr, statusLabel, statusTone } from '@/lib/format';
function Inner() {
  const me = useMe()!;
  const all = useDB((s) => s.orders).filter((o) => o.userId === me.id);
  const [tab, setTab] = useState<'all' | 'active' | 'delivered' | 'cancelled'>('all');
  const list = all.filter((o) => tab === 'all' ? true : tab === 'active' ? !['delivered', 'cancelled'].includes(o.status) : o.status === tab);
  return (
    <div>
      <h1 className="mb-4 text-2xl font-extrabold">My orders</h1>
      <div className="mb-4 flex gap-2">{(['all', 'active', 'delivered', 'cancelled'] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`chip capitalize ${tab === t ? 'chip-active' : ''}`}>{t}</button>)}</div>
      {!list.length ? <div className="card"><Empty img="/img/ui-box.webp" title="No orders here" text="Your orders will show up here." cta="Start shopping" href="/" /></div> : (
        <div className="space-y-3">{list.map((o) => (
          <Link key={o.id} href={`/account/orders/${o.orderNo}`} className="card flex items-center gap-4 p-4 transition hover:shadow-lift">
            <div className="flex -space-x-3">{o.items.slice(0, 3).map((i) => <span key={i.variantId} className="relative h-12 w-12 rounded-xl bg-canvas ring-2 ring-white"><Image src={i.image} alt="" fill sizes="48px" className="object-contain p-1" /></span>)}</div>
            <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="font-bold">{o.orderNo}</span><span className={`badge ${statusTone(o.status)}`}>{statusLabel[o.status]}</span></div><div className="text-xs text-ink-3">{fmtDateTime(o.createdAt)} · {o.items.length} items · {o.paymentMethod === 'cod' ? 'COD' : 'Online (demo)'}</div></div>
            <div className="text-right font-bold">{inr(o.total)}</div><ChevronRight size={18} className="text-ink-4" />
          </Link>))}</div>
      )}
    </div>
  );
}
export default function Page() { return <RequireAuth><Inner /></RequireAuth>; }
