'use client';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { PageHead, TableWrap, Td, Th } from '@/components/admin/ui';
import { useDB } from '@/store/db';
import { fmtDateTime, inr } from '@/lib/format';
const tone: Record<string, string> = { requested: 'bg-blue-50 text-blue-700', approved: 'bg-amber-50 text-amber-800', rejected: 'bg-red-50 text-red-700', refunded: 'bg-brand-50 text-brand-700' };
export default function Returns() {
  const returns = useDB((s) => s.returns);
  const tickets = useDB((s) => s.tickets);
  const customers = useDB((s) => s.customers);
  const [reply, setReply] = useState<Record<string, string>>({});
  const name = (id: string) => customers.find((c) => c.id === id)?.name ?? 'Customer';
  return (
    <div>
      <PageHead title="Returns & support" sub="Review return requests, process refunds (demo) and answer customer tickets" />
      <h2 className="mb-2 font-bold">Return requests</h2>
      <TableWrap>
        <thead className="bg-canvas"><tr><Th>Order</Th><Th>Customer</Th><Th>Reason</Th><Th>Refund</Th><Th>Status</Th><Th>Actions</Th></tr></thead>
        <tbody className="divide-y divide-line">{returns.map((r) => (
          <tr key={r.id}><Td><Link href={`/admin/orders/${r.orderNo}`} className="font-semibold text-brand-700">{r.orderNo}</Link><div className="text-xs text-ink-3">{fmtDateTime(r.createdAt)}</div></Td><Td>{name(r.userId)}</Td><Td><div>{r.reason}</div><div className="text-xs text-ink-3">{r.details}</div></Td><Td className="font-semibold">{inr(r.amount)}</Td><Td><span className={`badge capitalize ${tone[r.status]}`}>{r.status}</span></Td>
            <Td><div className="flex flex-wrap gap-1">{r.status === 'requested' && <><button onClick={() => { useDB.getState().setReturnStatus(r.id, 'approved'); toast.success('Return approved'); }} className="btn-outline py-1 text-xs">Approve</button><button onClick={() => { useDB.getState().setReturnStatus(r.id, 'rejected'); toast('Return rejected'); }} className="btn-outline py-1 text-xs text-red-600">Reject</button></>}{r.status === 'approved' && <button onClick={() => { useDB.getState().setReturnStatus(r.id, 'refunded'); toast.success('Refund marked complete (demo)'); }} className="btn-primary py-1 text-xs">Mark refunded</button>}{['refunded', 'rejected'].includes(r.status) && <span className="text-xs text-ink-3">Closed</span>}</div></Td></tr>))}
          {!returns.length && <tr><td colSpan={6} className="p-8 text-center text-ink-3">No return requests.</td></tr>}</tbody>
      </TableWrap>
      <h2 className="mb-2 mt-6 font-bold">Support tickets</h2>
      <div className="space-y-3">{tickets.map((t) => (
        <div key={t.id} className="card p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><b>{t.subject}</b> <span className="text-ink-3">· {name(t.userId)} · {fmtDateTime(t.at)}{t.orderNo ? ` · ${t.orderNo}` : ''}</span></div><span className={`badge ${t.status === 'open' ? 'bg-blue-50 text-blue-700' : 'bg-brand-50 text-brand-700'}`}>{t.status}</span></div>
          <p className="mt-1 text-ink-2">{t.message}</p>
          {t.reply ? <div className="mt-2 rounded-xl bg-canvas p-2.5 text-xs"><b>Reply:</b> {t.reply}</div> : <div className="mt-2 flex gap-2"><input className="input" placeholder="Write a reply" value={reply[t.id] ?? ''} onChange={(e) => setReply({ ...reply, [t.id]: e.target.value })} /><button onClick={() => { const m = (reply[t.id] ?? '').trim(); if (m.length < 2) return toast.error('Write a reply'); useDB.getState().upsert('tickets', { ...t, reply: m, status: 'resolved' }); useDB.getState().notify(t.userId, 'Support replied', m, '/account/support'); toast.success('Reply sent to customer (in-app, demo)'); }} className="btn-primary shrink-0">Reply & resolve</button></div>}
        </div>))}{!tickets.length && <div className="card p-8 text-center text-ink-3">No tickets.</div>}</div>
    </div>
  );
}
