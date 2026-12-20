'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Search, Download } from 'lucide-react';
import { PageHead, StatusBadge, TableWrap, Td, Th, Toggle, downloadCSV } from '@/components/admin/ui';
import Modal from '@/components/ui/Modal';
import { useDB } from '@/store/db';
import { fmtDate, fmtDateTime, inr } from '@/lib/format';
import type { Customer } from '@/lib/types';
export default function Customers() {
  const customers = useDB((s) => s.customers);
  const orders = useDB((s) => s.orders);
  const addresses = useDB((s) => s.addresses);
  const [q, setQ] = useState('');
  const [view, setView] = useState<Customer | null>(null);
  const rows = useMemo(() => customers.map((c) => { const os = orders.filter((o) => o.userId === c.id); return { c, n: os.length, spent: os.filter((o) => o.status !== 'cancelled').reduce((a, o) => a + o.total, 0), last: os[0]?.createdAt }; }).filter((r) => !q || `${r.c.name} ${r.c.email} ${r.c.phone}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.spent - a.spent), [customers, orders, q]);
  return (
    <div>
      <PageHead title="Customers" sub={`${customers.length} registered customers`}><button onClick={() => downloadCSV('customers.csv', [['Name', 'Email', 'Phone', 'Orders', 'Spent', 'Joined'], ...rows.map((r) => [r.c.name, r.c.email, r.c.phone, r.n, r.spent, r.c.createdAt])])} className="btn-outline"><Download size={16} />Export</button></PageHead>
      <div className="relative mb-3"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" /><input className="input pl-9" placeholder="Search name, email or phone" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <TableWrap>
        <thead className="bg-canvas"><tr><Th>Customer</Th><Th>Contact</Th><Th>Tier</Th><Th>Orders</Th><Th>Total spent</Th><Th>Last order</Th><Th>Active</Th></tr></thead>
        <tbody className="divide-y divide-line">{rows.map(({ c, n, spent, last }) => (
          <tr key={c.id} className="hover:bg-canvas/60">
            <Td><button onClick={() => setView(c)} className="flex items-center gap-3 text-left"><span className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">{c.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}</span><span><span className="block font-semibold hover:text-brand-700">{c.name}</span><span className="text-xs text-ink-3">Joined {fmtDate(c.createdAt)}</span></span></button></Td>
            <Td><div className="text-xs">{c.email}</div><div className="text-xs text-ink-3">{c.phone}</div></Td>
            <Td><select value={c.tier ?? 'New'} onChange={(e) => { useDB.getState().upsert('customers', { ...c, tier: e.target.value as Customer['tier'] }); toast.success('Tier updated'); }} className="rounded-lg border border-line px-2 py-1 text-xs" aria-label="Tier"><option>Gold</option><option>Silver</option><option>New</option></select></Td>
            <Td>{n}</Td><Td className="font-semibold">{inr(spent)}</Td><Td className="text-xs text-ink-3">{last ? fmtDate(last) : '-'}</Td>
            <Td><Toggle on={!c.blocked} label="Active" onChange={(b) => { useDB.getState().upsert('customers', { ...c, blocked: !b }); toast.success(b ? 'Customer unblocked' : 'Customer blocked'); }} /></Td>
          </tr>))}</tbody>
      </TableWrap>
      <Modal open={!!view} onClose={() => setView(null)} title={view?.name}>
        {view && <div className="space-y-4 p-5 text-sm">
          <div className="grid grid-cols-2 gap-3"><div><div className="label">Email</div>{view.email}</div><div><div className="label">Phone</div>{view.phone}</div></div>
          <div><div className="label">Addresses</div>{addresses.filter((a) => a.userId === view.id).map((a) => <div key={a.id} className="text-ink-2">{a.label}: {a.line1}, {a.city} {a.pincode}</div>)}{!addresses.some((a) => a.userId === view.id) && <span className="text-ink-3">None saved</span>}</div>
          <div><div className="label">Orders</div><div className="space-y-1.5">{orders.filter((o) => o.userId === view.id).slice(0, 8).map((o) => <Link key={o.id} href={`/admin/orders/${o.orderNo}`} className="flex items-center justify-between rounded-xl bg-canvas p-2.5"><span><b>{o.orderNo}</b> <span className="text-xs text-ink-3">{fmtDateTime(o.createdAt)}</span></span><span className="flex items-center gap-2"><StatusBadge s={o.status} />{inr(o.total)}</span></Link>)}</div></div>
        </div>}
      </Modal>
    </div>
  );
}
