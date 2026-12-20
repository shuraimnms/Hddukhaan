'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Download, Search } from 'lucide-react';
import { PageHead, StatusBadge, TableWrap, Td, Th, downloadCSV } from '@/components/admin/ui';
import { useScopedOrders } from '@/components/admin/useScoped';
import { useDB } from '@/store/db';
import { FLOW, fmtDateTime, inr, payLabel, statusLabel } from '@/lib/format';
import type { OrderStatus } from '@/lib/types';
const TABS = ['all', 'placed', 'confirmed', 'processing', 'packed', 'out_for_delivery', 'delivered', 'cancelled'] as const;
export default function Orders() {
  const orders = useScopedOrders();
  const stores = useDB((s) => s.stores);
  const [tab, setTab] = useState<(typeof TABS)[number]>('all');
  const [q, setQ] = useState('');
  const [pay, setPay] = useState('');
  const [sel, setSel] = useState<string[]>([]);
  const list = useMemo(() => orders.filter((o) => (tab === 'all' || o.status === tab) && (!pay || o.paymentMethod === pay) && (!q || `${o.orderNo} ${o.customerName} ${o.customerPhone}`.toLowerCase().includes(q.toLowerCase()))), [orders, tab, q, pay]);
  const next = (s: OrderStatus) => FLOW[FLOW.indexOf(s as (typeof FLOW)[number]) + 1] as OrderStatus | undefined;
  const bulk = (st: OrderStatus) => { sel.forEach((n) => useDB.getState().setOrderStatus(n, st)); toast.success(`${sel.length} order(s) marked ${statusLabel[st]}`); setSel([]); };
  return (
    <div>
      <PageHead title="Orders" sub={`${orders.length} orders`}>
        <button onClick={() => downloadCSV('hd-dukaan-orders.csv', [['Order', 'Date', 'Customer', 'Phone', 'Store', 'Items', 'Total', 'Payment', 'Payment status', 'Status'], ...list.map((o) => [o.orderNo, o.createdAt, o.customerName, o.customerPhone, stores.find((s) => s.id === o.storeId)?.name ?? '', o.items.length, o.total, o.paymentMethod, payLabel[o.paymentStatus], statusLabel[o.status]])])} className="btn-outline"><Download size={16} />Export CSV</button>
      </PageHead>
      <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto">{TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`chip shrink-0 ${tab === t ? 'chip-active' : ''}`}>{t === 'all' ? 'All' : statusLabel[t]} <span className="text-ink-4">{t === 'all' ? orders.length : orders.filter((o) => o.status === t).length}</span></button>)}</div>
      <div className="mb-3 flex flex-wrap gap-2">
        <div className="relative min-w-[220px] flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" /><input className="input pl-9" placeholder="Search order no, customer or phone" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input w-auto" value={pay} onChange={(e) => setPay(e.target.value)} aria-label="Payment filter"><option value="">All payments</option><option value="cod">Cash on Delivery</option><option value="online_demo">Online (demo)</option></select>
        {sel.length > 0 && <div className="flex items-center gap-2 rounded-xl bg-brand-50 px-3 text-sm"><b>{sel.length} selected</b><button onClick={() => bulk('confirmed')} className="btn-outline py-1.5 text-xs">Confirm</button><button onClick={() => bulk('packed')} className="btn-outline py-1.5 text-xs">Mark packed</button></div>}
      </div>
      <TableWrap>
        <thead className="bg-canvas"><tr><Th><input type="checkbox" aria-label="Select all" className="accent-brand-600" checked={sel.length > 0 && sel.length === list.length} onChange={(e) => setSel(e.target.checked ? list.map((o) => o.orderNo) : [])} /></Th><Th>Order</Th><Th>Customer</Th><Th>Delivery</Th><Th>Payment</Th><Th>Status</Th><Th className="text-right">Total</Th><Th>Action</Th></tr></thead>
        <tbody className="divide-y divide-line">
          {list.slice(0, 200).map((o) => { const n = o.status !== 'cancelled' ? next(o.status) : undefined; return (
            <tr key={o.id} className="hover:bg-canvas/60">
              <Td><input type="checkbox" aria-label={`Select ${o.orderNo}`} className="accent-brand-600" checked={sel.includes(o.orderNo)} onChange={(e) => setSel((s) => (e.target.checked ? [...s, o.orderNo] : s.filter((x) => x !== o.orderNo)))} /></Td>
              <Td><Link href={`/admin/orders/${o.orderNo}`} className="font-semibold text-brand-700 hover:underline">{o.orderNo}</Link><div className="text-xs text-ink-3">{fmtDateTime(o.createdAt)}</div></Td>
              <Td><div className="font-medium">{o.customerName}</div><div className="text-xs text-ink-3">{o.customerPhone}</div></Td>
              <Td><div className="text-xs"><span className={`badge ${o.deliveryType === 'express' ? 'bg-amber-100 text-amber-800' : 'bg-canvas text-ink-2'}`}>{o.deliveryType}</span></div><div className="mt-0.5 text-xs text-ink-3">{o.address.pincode} · {o.slotLabel}</div></Td>
              <Td><div className="text-xs font-medium">{o.paymentMethod === 'cod' ? 'COD' : 'Online (demo)'}</div><div className="text-[11px] text-ink-3">{payLabel[o.paymentStatus].split(' (')[0]}</div></Td>
              <Td><StatusBadge s={o.status} /></Td>
              <Td className="text-right font-semibold">{inr(o.total)}</Td>
              <Td>{n ? <button onClick={() => { useDB.getState().setOrderStatus(o.orderNo, n); toast.success(`${o.orderNo} → ${statusLabel[n]}`); }} className="btn-outline whitespace-nowrap py-1.5 text-xs">Mark {statusLabel[n].toLowerCase()}</button> : <Link href={`/admin/orders/${o.orderNo}`} className="text-xs font-semibold text-ink-3">View</Link>}</Td>
            </tr>); })}
          {!list.length && <tr><td colSpan={8} className="p-10 text-center text-sm text-ink-3">No orders match these filters.</td></tr>}
        </tbody>
      </TableWrap>
    </div>
  );
}
