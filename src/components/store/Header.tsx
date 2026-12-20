'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import Image from 'next/image';
import { ChevronDown, Heart, MapPin, ShoppingCart, User, Zap, Search, LayoutGrid } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import { useShop } from '@/store/shop';
import { useDB } from '@/store/db';
import { useMe, useTotals } from '@/store/hooks';
import { inr } from '@/lib/format';
import SearchBox from './SearchBox';
import Modal from '@/components/ui/Modal';

const MSGS = ['Free delivery on orders above ₹299 in Indiranagar', 'Use code FRESH20 for 20% off up to ₹150', 'Fresh fruits & vegetables delivered in 20 minutes', 'Demo store by Nextrova Labs: payments are simulated, no real money is charged'];
export default function Header() {
  const area = useShop((s) => s.area);
  const hydrated = useShop((s) => s.hydrated);
  const setLocOpen = useShop((s) => s.setLocOpen);
  const setCartOpen = useShop((s) => s.setCartOpen);
  const wish = useShop((s) => s.wishlist.length);
  const me = useMe();
  const t = useTotals();
  const count = t.lines.reduce((a, l) => a + l.qty, 0);
  const cats = useDB((s) => s.categories).filter((c) => c.active).sort((a, b) => a.sort - b.sort);
  const path = usePathname();
  const [mSearch, setMSearch] = useState(false);
  return (
    <>
      <div className="overflow-hidden bg-ink text-[12px] font-medium text-white/90">
        <div className="flex w-max animate-marquee gap-12 py-1.5">{[...MSGS, ...MSGS].map((m, i) => <span key={i} className="flex items-center gap-2"><Zap size={12} className="text-[#C8F169]" />{m}</span>)}</div>
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-xl">
        <div className="container-x flex h-[68px] items-center gap-3 lg:gap-6">
          <Logo />
          <button onClick={() => setLocOpen(true)} className="hidden min-w-0 max-w-[230px] items-center gap-2 rounded-xl px-2 py-1.5 text-left hover:bg-canvas md:flex">
            <MapPin size={20} className="shrink-0 text-brand-600" />
            <span className="min-w-0 leading-tight"><span className="block text-[13px] font-bold">Delivery in 20 mins</span><span className="flex items-center gap-0.5 truncate text-xs text-ink-3">{hydrated ? area : '...'}<ChevronDown size={12} /></span></span>
          </button>
          <div className="hidden flex-1 md:block"><SearchBox /></div>
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <button onClick={() => setMSearch(true)} className="btn-ghost px-2.5 md:hidden" aria-label="Search"><Search size={21} /></button>
            <Link href={hydrated && me ? '/account' : '/login'} className="btn-ghost hidden px-3 sm:inline-flex"><User size={20} /><span className="hidden lg:inline">{hydrated && me ? me.name.split(' ')[0] : 'Login'}</span></Link>
            <Link href="/account/wishlist" className="btn-ghost relative hidden px-2.5 sm:inline-flex" aria-label="Wishlist"><Heart size={20} />{hydrated && wish > 0 && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">{wish}</span>}</Link>
            <button onClick={() => setCartOpen(true)} className="btn-primary h-11 min-w-[44px] px-3 sm:px-4" aria-label="Open cart">
              <ShoppingCart size={19} />
              {hydrated && count > 0 ? <span key={count} className="animate-pop text-left leading-tight"><span className="block text-[11px] font-medium opacity-90">{count} item{count > 1 ? 's' : ''}</span><span className="block text-[13px]">{inr(t.subtotal)}</span></span> : <span className="hidden sm:inline">My Cart</span>}
            </button>
          </div>
        </div>
        <button onClick={() => setLocOpen(true)} className="container-x flex items-center gap-1.5 pb-2 text-left text-xs md:hidden"><MapPin size={14} className="text-brand-600" /><span className="font-bold">Delivery in 20 mins</span><span className="truncate text-ink-3">· {hydrated ? area : '...'}</span><ChevronDown size={12} /></button>
        <nav className="border-t border-line/70">
          <div className="container-x no-scrollbar flex gap-1 overflow-x-auto py-1.5">
            <Link href="/categories" className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold ${path === '/categories' ? 'bg-brand-50 text-brand-700' : 'text-ink-2 hover:bg-canvas'}`}><LayoutGrid size={15} />All</Link>
            <Link href="/deals" className={`flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-[13px] font-semibold ${path === '/deals' ? 'bg-orange-50 text-orange-700' : 'text-orange-600 hover:bg-orange-50'}`}><Zap size={14} />Deals</Link>
            {cats.map((c) => (
              <Link key={c.id} href={`/c/${c.slug}`} className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${path === `/c/${c.slug}` ? 'bg-brand-50 text-brand-700' : 'text-ink-2 hover:bg-canvas'}`}>
                <Image src={c.image} alt="" width={20} height={20} />{c.name}
              </Link>
            ))}
          </div>
        </nav>
      </header>
      <Modal open={mSearch} onClose={() => setMSearch(false)} title="Search HD Dukaan"><div className="min-h-[60vh] p-4"><SearchBox autoFocus onDone={() => setMSearch(false)} /></div></Modal>
    </>
  );
}
