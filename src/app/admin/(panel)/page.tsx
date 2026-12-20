'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useMemo } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, CheckCircle2, Clock, IndianRupee, Package, ShoppingCart, Users } from 'lucide-react';
import { PageHead, Stat, StatusBadge, TableWrap, Td, Th } from '@/components/admin/ui';
import { useScopedOrders, revenueOf } from '@/components/admin/useScoped';
import { useDB } from '@/store/db';
import { fmtDateTime, inr, localISO, statusLabel } from '@/lib/format';
const COLORS = ['#7C3AED', '#2563EB', '#0EA5E9', '#14B8A6', '#F59E0B', '#139C5B', '#E11D48'];
export default function Dashboard() {
  const orders = useScopedOrders();
  const products = useDB((s) => s.products);
  const customers = useDB((s) => s.customers);
  const cats = useDB((s) => s.categories);
  const d = useMemo(() => {
    const revenue = orders.reduce((a, o) => a + revenueOf(o), 0);
    const pending = orders.filter((o) => !['delivered', 'cancelled'].includes(o.status)).length;
    const completed = orders.filter((o) => o.status === 'delivered').length;
    const low = products.flatMap((p) => p.variants.filter((v) => v.stock <= 10).map((v) => ({ p, v }))).sort((a, b) => a.v.stock - b.v.stock);
    const days = Array.from({ length: 14 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - (13 - i)); return localISO(x); });
    const series = days.map((k) => { const os = orders.filter((o) => localISO(new Date(o.createdAt)) === k); return { day: new Date(k).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), revenue: os.reduce((a, o) => a + revenueOf(o), 0), orders: os.length }; });
    const byStatus = Object.entries(orders.reduce<Record<string, number>>((a, o) => ({ ...a, [o.status]: (a[o.status] ?? 0) + 1 }), {})).map(([k, v]) => ({ name: statusLabel[k], value: v, k }));
    const catRev: Record<string, number> = {};
    orders.filter((o) => o.status !== 'cancelled').forEach((o) => o.items.forEach((i) => { const c = products.find((p) => p.id === i.productId)?.categoryId ?? ''; catRev[c] = (catRev[c] ?? 0) + i.price * i.qty; }));
    const topCats = Object.entries(catRev).map(([id, v]) => ({ name: cats.find((c) => c.id === id)?.name.split(' ')[0] ?? id, value: v })).sort((a, b) => b.value - a.value).slice(0, 7);
    const today = localISO(new Date());
    const todayRev = orders.filter((o) => localISO(new Date(o.createdAt)) === today).reduce((a, o) => a + revenueOf(o), 0);
    return { revenue, pending, completed, low, series, byStatus, topCats, todayRev, aov: orders.length ? revenue / Math.max(1, orders.filter((o) => o.status !== 'cancelled').length) : 0 };
  }, [orders, products, cats]);
  return (
    <div>
      <PageHead title="Dashboard" sub={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}! Here is how the store is doing.`}><Link href="/admin/orders" className="btn-primary">Manage orders</Link></PageHead>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total revenue" value={inr(d.revenue)} sub={`Today ${inr(d.todayRev)}`} icon={IndianRupee} />
        <Stat label="Total orders" value={orders.length} sub={`Avg. order ${inr(d.aov)}`} icon={ShoppingCart} tone="blue" />
        <Stat label="Customers" value={customers.length} sub="Registered accounts" icon={Users} tone="violet" />
        <Stat label="Products" value={products.length} sub={`${products.filter((p) => p.active).length} live`} icon={Package} tone="slate" />
        <Stat label="Pending orders" value={d.pending} sub="Need action" icon={Clock} tone="amber" />
        <Stat label="Completed orders" value={d.completed} sub="Delivered" icon={CheckCircle2} />
        <Stat label="Low-stock items" value={d.low.length} sub="10 units or fewer" icon={AlertTriangle} tone="rose" />
        <Stat label="Cancelled" value={orders.filter((o) => o.status === 'cancelled').length} sub="All time" icon={ShoppingCart} tone="slate" />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[2fr_1fr]">
        <div className="card p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Sales, last 14 days</h2><span className="text-xs text-ink-3">Revenue (₹)</span></div>
          <div className="h-72"><ResponsiveContainer><AreaChart data={d.series} margin={{ left: -10, right: 8 }}><defs><linearGradient id="rv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#139C5B" stopOpacity={0.35} /><stop offset="100%" stopColor="#139C5B" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#E7ECE9" vertical={false} /><XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6B7770' }} tickLine={false} axisLine={false} /><YAxis tick={{ fontSize: 11, fill: '#6B7770' }} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} /><Tooltip formatter={(v, n) => (n === 'revenue' ? inr(Number(v)) : String(v))} contentStyle={{ borderRadius: 12, border: '1px solid #E7ECE9' }} /><Area type="monotone" dataKey="revenue" stroke="#0B8049" strokeWidth={2.5} fill="url(#rv)" /></AreaChart></ResponsiveContainer></div>
        </div>
        <div className="card p-5">
          <h2 className="mb-3 font-bold">Orders by status</h2>
          <div className="h-52"><ResponsiveContainer><PieChart><Pie data={d.byStatus} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>{d.byStatus.map((x, i) => <Cell key={x.k} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ borderRadius: 12 }} /></PieChart></ResponsiveContainer></div>
          <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">{d.byStatus.map((x, i) => <div key={x.k} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />{x.name}<span className="ml-auto font-semibold">{x.value}</span></div>)}</div>
        </div>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[2fr_1fr]">
        <div>
          <div className="mb-2 flex items-center justify-between"><h2 className="font-bold">Recent transactions</h2><Link href="/admin/orders" className="text-sm font-semibold text-brand-700">View all</Link></div>
          <TableWrap>
            <thead className="bg-canvas"><tr><Th>Order</Th><Th>Customer</Th><Th>Payment</Th><Th>Status</Th><Th className="text-right">Amount</Th></tr></thead>
            <tbody className="divide-y divide-line">{orders.slice(0, 8).map((o) => (
              <tr key={o.id} className="hover:bg-canvas/60"><Td><Link href={`/admin/orders/${o.orderNo}`} className="font-semibold text-brand-700">{o.orderNo}</Link><div className="text-xs text-ink-3">{fmtDateTime(o.createdAt)}</div></Td><Td>{o.customerName}</Td><Td><span className="text-xs">{o.paymentMethod === 'cod' ? 'COD' : 'Online (demo)'}</span></Td><Td><StatusBadge s={o.status} /></Td><Td className="text-right font-semibold">{inr(o.total)}</Td></tr>))}</tbody>
          </TableWrap>
        </div>
        <div className="space-y-4">
          <div className="card p-5"><h2 className="mb-3 font-bold">Top categories by sales</h2><div className="h-56"><ResponsiveContainer><BarChart data={d.topCats} layout="vertical" margin={{ left: 10 }}><XAxis type="number" hide /><YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={70} axisLine={false} tickLine={false} /><Tooltip formatter={(v) => inr(Number(v))} contentStyle={{ borderRadius: 12 }} /><Bar dataKey="value" fill="#139C5B" radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer></div></div>
          <div className="card p-5">
            <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Low stock</h2><Link href="/admin/inventory?low=1" className="text-sm font-semibold text-brand-700">Restock</Link></div>
            <div className="space-y-2">{d.low.slice(0, 6).map(({ p, v }) => <div key={v.id} className="flex items-center gap-3 text-sm"><span className="relative h-9 w-9 shrink-0 rounded-lg bg-canvas"><Image src={p.images[0]} alt="" fill sizes="36px" className="object-contain p-1" /></span><span className="min-w-0 flex-1"><span className="line-clamp-1 font-medium">{p.name}</span><span className="text-xs text-ink-3">{v.label}</span></span><span className={`badge ${v.stock === 0 ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'}`}>{v.stock} left</span></div>)}{!d.low.length && <p className="text-sm text-ink-3">All items are well stocked.</p>}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
