'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { MessageCircle, Phone, Mail, ChevronDown } from 'lucide-react';
import RequireAuth from '@/components/store/RequireAuth';
import { useMe } from '@/store/hooks';
import { useDB } from '@/store/db';
import { fmtDateTime, uid, FAQS } from '@/lib/format';
function Inner() {
  const me = useMe()!;
  const tickets = useDB((s) => s.tickets).filter((t) => t.userId === me.id);
  const orders = useDB((s) => s.orders).filter((o) => o.userId === me.id);
  const [f, setF] = useState({ orderNo: '', subject: '', message: '' });
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Help & support</h1>
      <div className="grid gap-3 sm:grid-cols-3">{[{ i: Phone, t: 'Call us', s: '1800 200 4000 (demo)' }, { i: Mail, t: 'Email', s: 'care@hddukaan.in (demo)' }, { i: MessageCircle, t: 'Chat', s: 'Raise a ticket below' }].map(({ i: I, t, s }) => <div key={t} className="card p-4"><I className="text-brand-600" size={20} /><div className="mt-2 font-bold">{t}</div><div className="text-xs text-ink-3">{s}</div></div>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); if (f.subject.trim().length < 3 || f.message.trim().length < 5) return toast.error('Add a subject and message'); useDB.getState().upsert('tickets', { id: uid('t'), userId: me.id, orderNo: f.orderNo || undefined, subject: f.subject.trim(), message: f.message.trim(), status: 'open', at: new Date().toISOString() }); setF({ orderNo: '', subject: '', message: '' }); toast.success('Ticket raised. We will get back soon.'); }} className="card space-y-3 p-5">
        <h2 className="font-bold">Raise a ticket</h2>
        <div className="grid gap-3 sm:grid-cols-2"><select className="input" value={f.orderNo} onChange={(e) => setF({ ...f, orderNo: e.target.value })}><option value="">Not about an order</option>{orders.map((o) => <option key={o.id} value={o.orderNo}>Order {o.orderNo}</option>)}</select><input className="input" placeholder="Subject" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></div>
        <textarea className="input min-h-[90px]" placeholder="Describe your issue" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
        <button className="btn-primary">Submit ticket</button>
      </form>
      {tickets.length > 0 && <div className="card divide-y divide-line">{tickets.map((t) => <div key={t.id} className="p-4 text-sm"><div className="flex items-center justify-between"><span className="font-semibold">{t.subject}</span><span className={`badge ${t.status === 'open' ? 'bg-blue-50 text-blue-700' : 'bg-brand-50 text-brand-700'}`}>{t.status}</span></div><div className="text-ink-2">{t.message}</div>{t.reply && <div className="mt-2 rounded-xl bg-canvas p-2 text-xs"><b>Store reply:</b> {t.reply}</div>}<div className="mt-1 text-xs text-ink-3">{fmtDateTime(t.at)}{t.orderNo ? ` · ${t.orderNo}` : ''}</div></div>)}</div>}
      <div className="card p-5"><h2 className="mb-2 font-bold">Frequently asked questions</h2>{FAQS.map(([q, a], i) => <div key={q} className="border-b border-line last:border-0"><button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold">{q}<ChevronDown size={16} className={`transition ${open === i ? 'rotate-180' : ''}`} /></button>{open === i && <p className="pb-3 text-sm text-ink-2">{a}</p>}</div>)}</div>
    </div>
  );
}
export default function Page() { return <RequireAuth><Inner /></RequireAuth>; }
