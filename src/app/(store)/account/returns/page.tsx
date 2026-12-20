'use client';
import Link from 'next/link';
import RequireAuth from '@/components/store/RequireAuth';
import { Empty } from '@/components/ui/misc';
import { useMe } from '@/store/hooks';
import { useDB } from '@/store/db';
import { fmtDate, inr } from '@/lib/format';
const tone: Record<string, string> = { requested: 'bg-blue-50 text-blue-700', approved: 'bg-amber-50 text-amber-800', rejected: 'bg-red-50 text-red-700', refunded: 'bg-brand-50 text-brand-700' };
function Inner() {
  const me = useMe()!;
  const list = useDB((s) => s.returns).filter((r) => r.userId === me.id);
  return (
    <div>
      <h1 className="mb-1 text-2xl font-extrabold">Returns & refunds</h1>
      <p className="mb-4 text-sm text-ink-3">Request a return from any delivered order. Refunds shown here are part of the demo.</p>
      {!list.length ? <div className="card"><Empty img="/img/ui-box.webp" title="No return requests" text="Open a delivered order and tap Return / refund." cta="My orders" href="/account/orders" /></div> : (
        <div className="space-y-3">{list.map((r) => (
          <Link key={r.id} href={`/account/orders/${r.orderNo}`} className="card flex items-center justify-between gap-3 p-4">
            <div><div className="font-bold">Order {r.orderNo}</div><div className="text-sm text-ink-2">{r.reason}{r.details ? ` · ${r.details}` : ''}</div><div className="text-xs text-ink-3">{fmtDate(r.createdAt)}</div></div>
            <div className="text-right"><span className={`badge capitalize ${tone[r.status]}`}>{r.status}</span><div className="mt-1 font-bold">{inr(r.amount)}</div></div>
          </Link>))}</div>
      )}
    </div>
  );
}
export default function Page() { return <RequireAuth><Inner /></RequireAuth>; }
