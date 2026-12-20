'use client';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Mail, Phone, MapPin } from 'lucide-react';
import Logo from '@/components/ui/Logo';
import { useDB } from '@/store/db';
export default function Footer() {
  const cats = useDB((s) => s.categories).filter((c) => c.active);
  const [email, setEmail] = useState('');
  return (
    <footer className="mt-16 bg-ink pb-24 text-white/80 md:pb-0">
      <div className="container-x grid gap-10 py-12 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm text-white/60">HD Dukaan is your all-in-one neighbourhood supermarket online. Fresh produce, daily essentials and 200+ products delivered to your door in minutes.</p>
          <div className="mt-5 space-y-2 text-sm">
            <div className="flex items-center gap-2"><Phone size={15} className="text-brand-300" />1800 200 4000 (demo)</div>
            <div className="flex items-center gap-2"><Mail size={15} className="text-brand-300" />care@hddukaan.in (demo)</div>
            <div className="flex items-center gap-2"><MapPin size={15} className="text-brand-300" />100 Feet Road, Indiranagar, Bengaluru</div>
          </div>
          <div className="mt-5 flex gap-2">{['IG', 'FB', 'YT', 'X'].map((s) => <span key={s} className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-[11px] font-bold text-white/70" aria-hidden>{s}</span>)}</div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2">
            <h4 className="mb-3 text-sm font-bold text-white">Categories</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">{cats.map((c) => <Link key={c.id} href={`/c/${c.slug}`} className="truncate hover:text-white">{c.name}</Link>)}</div>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-bold text-white">Company</h4>
            <div className="space-y-1.5 text-sm"><Link href="/about" className="block hover:text-white">About us</Link><Link href="/deals" className="block hover:text-white">Offers</Link><Link href="/brands" className="block hover:text-white">Brands</Link><Link href="/admin" className="block hover:text-white">Store admin</Link><Link href="/credits" className="block hover:text-white">Image credits</Link></div>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-bold text-white">Help</h4>
            <div className="space-y-1.5 text-sm"><Link href="/help" className="block hover:text-white">Help & FAQs</Link><Link href="/account/orders" className="block hover:text-white">Track order</Link><Link href="/terms" className="block hover:text-white">Terms</Link><Link href="/privacy" className="block hover:text-white">Privacy</Link><Link href="/refunds" className="block hover:text-white">Returns & refunds</Link></div>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
          <form onSubmit={(e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error('Enter a valid email'); useDB.setState((s) => ({ newsletter: [...new Set([email, ...s.newsletter])] })); setEmail(''); toast.success('Subscribed! (demo)'); }} className="flex w-full max-w-md gap-2">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email for offers" className="input border-white/10 bg-white/5 text-white placeholder:text-white/40" />
            <button className="btn-primary shrink-0">Subscribe</button>
          </form>
          <div className="text-xs text-white/50">© 2026 HD Dukaan. Client demo. Designed &amp; Developed by <span className="font-semibold text-white">NEXTROVA LABS</span>.</div>
        </div>
      </div>
    </footer>
  );
}
