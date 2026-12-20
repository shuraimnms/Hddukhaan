'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDB } from '@/store/db';
export const THEMES: Record<string, { bg: string; text: string; sub: string; btn: string; blob: string }> = {
  green: { bg: 'linear-gradient(120deg,#0A5232 0%,#0B8049 55%,#1DB46A 100%)', text: 'text-white', sub: 'text-white/80', btn: 'bg-[#C8F169] text-ink hover:bg-white', blob: '#C8F169' },
  dark: { bg: 'linear-gradient(120deg,#0E1B14 0%,#1B2E24 60%,#24402F 100%)', text: 'text-white', sub: 'text-white/70', btn: 'bg-gold text-ink hover:bg-white', blob: '#F4B400' },
  berry: { bg: 'linear-gradient(120deg,#5B1236 0%,#A21C5A 60%,#E0457B 100%)', text: 'text-white', sub: 'text-white/80', btn: 'bg-white text-[#A21C5A] hover:bg-pink-50', blob: '#FFC2D6' },
  ocean: { bg: 'linear-gradient(120deg,#0B2545 0%,#13426E 55%,#1F6FB2 100%)', text: 'text-white', sub: 'text-white/75', btn: 'bg-white text-[#13426E] hover:bg-sky-50', blob: '#7CC4FF' },
  sunset: { bg: 'linear-gradient(135deg,#FFE7D6 0%,#FFD0B5 100%)', text: 'text-ink', sub: 'text-ink-2', btn: 'bg-ink text-white hover:bg-black', blob: '#FF8A5B' },
  lime: { bg: 'linear-gradient(135deg,#ECF9D2 0%,#D7F2A6 100%)', text: 'text-ink', sub: 'text-ink-2', btn: 'bg-brand-700 text-white hover:bg-brand-800', blob: '#8FD14F' },
};
export default function Hero() {
  const banners = useDB((s) => s.banners).filter((b) => b.active && b.placement === 'hero').sort((a, b) => a.sort - b.sort);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = banners.length;
  useEffect(() => { if (paused || n < 2) return; const t = setInterval(() => setI((x) => (x + 1) % n), 5500); return () => clearInterval(t); }, [paused, n]);
  if (!n) return null;
  const b = banners[i % n];
  const th = THEMES[b.theme] ?? THEMES.green;
  return (
    <section className="container-x pt-4 sm:pt-6" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative h-[300px] overflow-hidden rounded-[28px] shadow-lift sm:h-[360px] lg:h-[400px]">
        <AnimatePresence mode="wait">
          <motion.div key={b.id} className="absolute inset-0" style={{ background: th.bg }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, info) => { if (info.offset.x < -60) setI((x) => (x + 1) % n); if (info.offset.x > 60) setI((x) => (x - 1 + n) % n); }}>
            <div className="absolute -right-20 -top-20 h-[380px] w-[380px] rounded-full opacity-25 blur-3xl" style={{ background: th.blob }} />
            <div className="absolute bottom-0 right-[18%] h-[220px] w-[220px] rounded-full opacity-20 blur-3xl" style={{ background: th.blob }} />
            <div className="relative grid h-full grid-cols-1 items-center px-6 sm:px-12 md:grid-cols-[1.15fr_1fr]">
              <div className="z-10 max-w-xl">
                <motion.span initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className={`mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur ${th.text}`}>HD Dukaan Exclusive</motion.span>
                <motion.h1 initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }} className={`text-[28px] font-extrabold leading-[1.08] sm:text-[40px] lg:text-[48px] ${th.text}`}>{b.title}</motion.h1>
                <motion.p initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.22 }} className={`mt-3 max-w-md text-sm sm:text-base ${th.sub}`}>{b.subtitle}</motion.p>
                <motion.div initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
                  <Link href={b.href} className={`btn mt-6 h-12 px-6 text-[15px] shadow-lg ${th.btn}`}>{b.cta}<ArrowRight size={18} /></Link>
                </motion.div>
              </div>
              <div className="pointer-events-none absolute bottom-0 right-0 top-0 hidden w-[48%] md:block">
                {b.images.slice(0, 3).map((src, k) => (
                  <motion.div key={src} className="absolute" style={{ width: k === 0 ? 250 : 170, height: k === 0 ? 250 : 170, right: [`22%`, `4%`, `46%`][k], top: [`18%`, `8%`, `52%`][k] }}
                    initial={{ y: 30, opacity: 0, rotate: k === 1 ? 10 : k === 2 ? -10 : 0 }} animate={{ y: [0, -8, 0], opacity: 1 }} transition={{ delay: 0.15 + k * 0.1, y: { duration: 4 + k, repeat: Infinity, ease: 'easeInOut' } }}>
                    <Image src={src} alt="" fill sizes="250px" priority={k === 0} className="object-contain drop-shadow-2xl" />
                  </motion.div>
                ))}
              </div>
              <div className="pointer-events-none absolute -bottom-4 right-2 h-40 w-40 md:hidden"><Image src={b.images[0]} alt="" fill sizes="160px" className="object-contain opacity-90 drop-shadow-xl" /></div>
            </div>
          </motion.div>
        </AnimatePresence>
        <button onClick={() => setI((i - 1 + n) % n)} aria-label="Previous banner" className="absolute left-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-ink shadow backdrop-blur hover:bg-white lg:grid"><ChevronLeft size={20} /></button>
        <button onClick={() => setI((i + 1) % n)} aria-label="Next banner" className="absolute right-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-ink shadow backdrop-blur hover:bg-white lg:grid"><ChevronRight size={20} /></button>
        <div className="absolute bottom-4 left-6 z-10 flex gap-1.5 sm:left-12">{banners.map((x, k) => <button key={x.id} onClick={() => setI(k)} aria-label={`Banner ${k + 1}`} className={`h-1.5 rounded-full transition-all ${k === i % n ? 'w-7 bg-white' : 'w-1.5 bg-white/50'}`} />)}</div>
      </div>
    </section>
  );
}
