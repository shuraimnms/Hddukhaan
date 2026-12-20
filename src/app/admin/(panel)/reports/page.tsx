'use client';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, IndianRupee, ShoppingCart, Receipt, TicketPercent } from 'lucide-react';
import { PageHead, Stat, TableWrap, Td, Th, downloadCSV } from '@/components/admin/ui';
import { useScopedOrders, revenueOf } from '@/components/admin/useScoped';
import { useDB } from '@/store/db';
import { inr, localISO } from '@/lib/format';
export default function Reports() {
  const all = useScopedOrders();
  const products = useDB((s) => s.products);
  const cats = useDB((s) => s.categories);
  const [range, setRange] = useState(30);
  const d = useMemo(() => {
    const from = Date.now() - range * 86400000;
    const os = all.filter((o) => new Date(o.createdAt).getTime() >= from);
    const live = os.filter((o) => o.status !== 'cancelled');
    const days = Array.from({ length: range }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - (range - 1 - i)); return localISO(x); });
    const daily = days.map((k) => { const x = live.filter((o) => localISO(new Date(o.createdAt)) === k); return { day: k.slice(5), revenue: x.reduce((a, o) => a + o.total, 0), orders: x.length }; });
    const prod: Record<string, { name: string; qty: number; rev: number }> = {};
    const cat: Record<string, number> = {};
    live.forEach((o) => o.items.forEach((i) => { prod[i.productId] ??= { name: i.name, qty: 0, rev: 0 }; prod[i.productId].qty += i.qty; prod[i.productId].rev += i.qty * i.price; const c = products.find((p) => p.id === i.productId)?.categoryId ?? ''; cat[c] = (cat[c] ?? 0) + i.qty * i.price; }));
    const pay = { cod: live.filter((o) => o.paymentMethod === 'cod').reduce((a, o) => a + o.total, 0), online: live.filter((o) => o.paymentMethod !== 'cod').reduce((a, o) => a + o.total, 0) };
    return { os, live, daily, top: Object.values(prod).sort((a, b) => b.rev - a.rev).slice(0, 10), cat: Object.entries(cat).map(([k, v]) => ({ name: cats.find((c) => c.id === k)?.name ?? k, v })).sort((a, b) => b.v - a.v), pay, revenue: live.reduce((a, o) => a + revenueOf(o), 0), disc: live.reduce((a, o) => a + o.couponDiscount, 0), tax: live.reduce((a, o) => a + o.tax, 0) };
  }, [all, range, products, cats]);
  return (
    <div>
      <PageHead title="Sales reports" sub="Revenue, best sellers and category performance">
        <select className="input w-auto" value={range} onChange={(e) => setRange(Number(e.target.value))} aria-label="Range">{[7, 14, 30].map((r) => <option key={r} value={r}>Last {r} days</option>)}</select>
        <button onClick={() => downloadCSV(`sales-${range}d.csv`, [['Date', 'Orders', 'Revenue'], ...d.daily.map((x) => [x.day, x.orders, x.revenue])])} className="btn-outline"><Download size={16} />Export</button>
      </PageHead>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="Net revenue" value={inr(d.revenue)} icon={IndianRupee} /><Stat label="Orders" value={d.live.length} sub={`${d.os.length - d.live.length} cancelled`} icon={ShoppingCart} tone="blue" /><Stat label="GST collected (incl.)" value={inr(d.tax)} icon={Receipt} tone="violet" /><Stat label="Coupon discounts" value={inr(d.disc)} icon={TicketPercent} tone="amber" /></div>
      <div className="card mt-4 p-5"><h2 className="mb-3 font-bold">Daily revenue</h2><div className="h-72"><ResponsiveContainer><BarChart data={d.daily} margin={{ left: -10 }}><CartesianGrid strokeDasharray="3 3" stroke="#E7ECE9" vertical={false} /><XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip formatter={(v) => inr(Number(v))} contentStyle={{ borderRadius: 12 }} /><Bar dataKey="revenue" fill="#139C5B" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <div><h2 className="mb-2 font-bold">Top products</h2><TableWrap><thead className="bg-canvas"><tr><Th>Product</Th><Th>Units</Th><Th className="text-right">Revenue</Th></tr></thead><tbody className="divide-y divide-line">{d.top.map((p) => <tr key={p.name}><Td>{p.name}</Td><Td>{p.qty}</Td><Td className="text-right font-semibold">{inr(p.rev)}</Td></tr>)}</tbody></TableWrap></div>
        <div className="card p-5"><h2 className="mb-3 font-bold">Category share</h2><div className="space-y-2">{d.cat.slice(0, 10).map((c) => <div key={c.name} className="text-sm"><div className="flex justify-between"><span>{c.name}</span><span className="font-semibold">{inr(c.v)}</span></div><div className="mt-1 h-1.5 rounded-full bg-canvas"><div className="h-full rounded-full bg-brand-500" style={{ width: `${(c.v / (d.cat[0]?.v || 1)) * 100}%` }} /></div></div>)}</div>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm"><div className="rounded-2xl bg-canvas p-3"><div className="text-xs text-ink-3">Cash on Delivery</div><div className="font-bold">{inr(d.pay.cod)}</div></div><div className="rounded-2xl bg-canvas p-3"><div className="text-xs text-ink-3">Online (demo)</div><div className="font-bold">{inr(d.pay.online)}</div></div></div></div>
      </div>
    </div>
  );
}
