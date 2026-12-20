'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Heart, Headphones, LogOut, MapPin, Package, RotateCcw, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { useMe } from '@/store/hooks';
import { useShop } from '@/store/shop';
import { useDB } from '@/store/db';
const NAV = [
  { href: '/account', l: 'Profile', i: UserRound }, { href: '/account/orders', l: 'My orders', i: Package }, { href: '/account/addresses', l: 'Addresses', i: MapPin },
  { href: '/account/wishlist', l: 'Wishlist', i: Heart }, { href: '/account/notifications', l: 'Notifications', i: Bell }, { href: '/account/returns', l: 'Returns & refunds', i: RotateCcw }, { href: '/account/support', l: 'Help & support', i: Headphones },
];
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const me = useMe();
  const path = usePathname();
  const router = useRouter();
  const logout = useShop((s) => s.logout);
  const unread = useDB((s) => (me ? s.notices.filter((n) => n.userId === me.id && !n.read).length : 0));
  if (!me) return <>{children}</>;
  return (
    <div className="container-x py-6">
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="lg:sticky lg:top-[150px] lg:self-start">
          <div className="card overflow-hidden">
            <div className="flex items-center gap-3 bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-white/20 text-lg font-extrabold">{me.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}</span>
              <div className="min-w-0"><div className="truncate font-bold">{me.name}</div><div className="truncate text-xs text-white/75">{me.phone}</div>{me.tier && <span className="badge mt-1 bg-white/20 text-white">{me.tier} member</span>}</div>
            </div>
            <nav className="no-scrollbar flex gap-1 overflow-x-auto p-2 lg:flex-col">
              {NAV.map(({ href, l, i: I }) => { const on = href === '/account' ? path === href : path.startsWith(href); return (
                <Link key={href} href={href} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${on ? 'bg-brand-50 text-brand-800' : 'text-ink-2 hover:bg-canvas'}`}><I size={17} />{l}{href === '/account/notifications' && unread > 0 && <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">{unread}</span>}</Link>); })}
              <button onClick={() => { logout(); toast('Logged out'); router.push('/'); }} className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"><LogOut size={17} />Log out</button>
            </nav>
          </div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
