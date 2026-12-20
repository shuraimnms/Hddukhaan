'use client';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Package, Wallet, Heart, MapPin } from 'lucide-react';
import RequireAuth from '@/components/store/RequireAuth';
import { useMe } from '@/store/hooks';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
import { inr, fmtDate } from '@/lib/format';
function Inner() {
  const me = useMe()!;
  const orders = useDB((s) => s.orders).filter((o) => o.userId === me.id);
  const addr = useDB((s) => s.addresses).filter((a) => a.userId === me.id);
  const wish = useShop((s) => s.wishlist.length);
  const [f, setF] = useState({ name: me.name, phone: me.phone, email: me.email });
  const saved = orders.filter((o) => o.status !== 'cancelled').reduce((a, o) => a + o.discount + o.couponDiscount, 0);
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.name.trim().length < 2 || !/^[6-9]\d{9}$/.test(f.phone) || !/^\S+@\S+\.\S+$/.test(f.email)) return toast.error('Please enter valid details');
    useDB.getState().upsert('customers', { ...me, ...f, name: f.name.trim() }); toast.success('Profile updated');
  };
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">Hello, {me.name.split(' ')[0]} 👋</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[{ i: Package, l: 'Orders', v: orders.length, h: '/account/orders' }, { i: Wallet, l: 'Total saved', v: inr(saved), h: '/account/orders' }, { i: Heart, l: 'Wishlist', v: wish, h: '/account/wishlist' }, { i: MapPin, l: 'Addresses', v: addr.length, h: '/account/addresses' }].map(({ i: I, l, v, h }) => (
          <Link key={l} href={h} className="card p-4 transition hover:shadow-lift"><I size={20} className="text-brand-600" /><div className="mt-2 font-display text-2xl font-extrabold">{v}</div><div className="text-xs text-ink-3">{l}</div></Link>
        ))}
      </div>
      <form onSubmit={save} className="card space-y-4 p-5">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Profile details</h2><span className="text-xs text-ink-3">Member since {fmtDate(me.createdAt)}</span></div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div><label className="label">Full name</label><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
          <div><label className="label">Mobile</label><input className="input" inputMode="numeric" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} /></div>
          <div><label className="label">Email</label><input className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        </div>
        <button className="btn-primary">Save changes</button>
      </form>
    </div>
  );
}
export default function Page() { return <RequireAuth><Inner /></RequireAuth>; }
