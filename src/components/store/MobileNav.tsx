'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, Zap, ShoppingCart, User } from 'lucide-react';
import { useShop } from '@/store/shop';
export default function MobileNav() {
  const path = usePathname();
  const count = useShop((s) => (s.hydrated ? s.cart.reduce((a, c) => a + c.qty, 0) : 0));
  const setCartOpen = useShop((s) => s.setCartOpen);
  const userId = useShop((s) => s.userId);
  const items = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/categories', label: 'Categories', icon: LayoutGrid },
    { href: '/deals', label: 'Deals', icon: Zap },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-safe backdrop-blur-xl md:hidden">
      <div className="grid grid-cols-5">
        {items.map(({ href, label, icon: I }) => (
          <Link key={href} href={href} className={`flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-semibold ${path === href ? 'text-brand-700' : 'text-ink-3'}`}><I size={21} strokeWidth={path === href ? 2.4 : 1.9} />{label}</Link>
        ))}
        <button onClick={() => setCartOpen(true)} className="relative flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-semibold text-ink-3"><ShoppingCart size={21} />Cart{count > 0 && <span key={count} className="absolute left-1/2 top-1 ml-1.5 grid h-4 min-w-4 animate-pop place-items-center rounded-full bg-brand-600 px-1 text-[10px] text-white">{count}</span>}</button>
        <Link href={userId ? '/account' : '/login'} className={`flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-semibold ${path.startsWith('/account') ? 'text-brand-700' : 'text-ink-3'}`}><User size={21} />Account</Link>
      </div>
    </nav>
  );
}
