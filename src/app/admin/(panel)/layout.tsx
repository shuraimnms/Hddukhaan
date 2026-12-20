'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { BarChart3, Boxes, Building2, ExternalLink, FolderTree, Home, Image as ImageIcon, LayoutDashboard, LogOut, Menu, Package, RotateCcw, Settings, ShoppingCart, TicketPercent, Truck, Users, X, Warehouse } from 'lucide-react';
import { LogoMark } from '@/components/ui/Logo';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
import { useAdminUI } from '@/components/admin/ui';
import { ADMIN_SESSION_KEY, IS_STATIC } from '@/lib/demoMode';
const NAV: [string, string, React.ElementType][] = [
  ['/admin', 'Dashboard', LayoutDashboard], ['/admin/orders', 'Orders', ShoppingCart], ['/admin/products', 'Products', Package], ['/admin/categories', 'Categories', FolderTree],
  ['/admin/inventory', 'Inventory', Warehouse], ['/admin/customers', 'Customers', Users], ['/admin/coupons', 'Coupons & discounts', TicketPercent], ['/admin/delivery', 'Delivery', Truck],
  ['/admin/homepage', 'Homepage & banners', ImageIcon], ['/admin/returns', 'Returns & support', RotateCcw], ['/admin/reports', 'Sales reports', BarChart3], ['/admin/stores', 'Stores & branches', Building2], ['/admin/settings', 'Settings', Settings],
];
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const hydrated = useShop((s) => s.hydrated);
  const pending = useDB((s) => s.orders.filter((o) => o.status === 'placed').length);
  const stores = useDB((s) => s.stores);
  const storeId = useAdminUI((s) => s.storeId);
  const setStore = useAdminUI((s) => s.setStore);
  const logout = async () => { if (IS_STATIC) { try { sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch { /* ignore */ } (window as unknown as { __hdAdmin?: number }).__hdAdmin = 0; } else await fetch('/api/admin/logout', { method: 'POST' }); toast('Signed out'); router.replace('/admin/login'); };
  const Side = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-5 py-5"><LogoMark /><div><div className="font-display font-extrabold text-white">HD Dukaan</div><div className="text-[11px] text-white/50">Admin console</div></div></div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {NAV.map(([href, l, I]) => { const on = href === '/admin' ? path === href : path.startsWith(href); return (
          <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${on ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}><I size={17} />{l}{href === '/admin/orders' && hydrated && pending > 0 && <span className="ml-auto rounded-full bg-[#C8F169] px-1.5 text-[11px] font-bold text-ink">{pending}</span>}</Link>); })}
      </nav>
      <div className="space-y-1 border-t border-white/10 p-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/60 hover:text-white"><Home size={16} />View storefront<ExternalLink size={12} /></Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/60 hover:text-white"><LogOut size={16} />Sign out</button>
        <div className="px-3 pt-2 text-[10px] text-white/30">Designed &amp; Developed by NEXTROVA LABS</div>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-ink lg:block">{Side}</aside>
      {open && <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} /><aside className="relative h-full w-72 bg-ink">{Side}<button onClick={() => setOpen(false)} className="absolute right-3 top-5 text-white/70" aria-label="Close menu"><X /></button></aside></div>}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
          <button onClick={() => setOpen(true)} className="lg:hidden" aria-label="Open menu"><Menu /></button>
          <div className="flex items-center gap-2 text-sm"><Boxes size={16} className="text-ink-3" /><select value={storeId} onChange={(e) => setStore(e.target.value)} className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm font-medium" aria-label="Store"><option value="all">All stores</option>{stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
          <span className="badge ml-auto bg-amber-100 text-amber-800">Demo data</span>
          <div className="hidden items-center gap-2 sm:flex"><span className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">SA</span><div className="leading-tight"><div className="text-sm font-semibold">Super Admin</div><div className="text-[11px] text-ink-3">All branches</div></div></div>
        </header>
        <main className="p-4 sm:p-6">{hydrated ? children : <div className="space-y-4"><div className="skeleton h-8 w-60" /><div className="grid gap-4 sm:grid-cols-4">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-28" />)}</div><div className="skeleton h-80" /></div>}</main>
      </div>
    </div>
  );
}
