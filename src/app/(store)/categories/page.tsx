'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useDB } from '@/store/db';
export default function Categories() {
  const cats = useDB((s) => s.categories).filter((c) => c.active).sort((a, b) => a.sort - b.sort);
  const products = useDB((s) => s.products);
  return (
    <div className="container-x py-6">
      <h1 className="text-2xl font-extrabold">All categories</h1>
      <p className="mb-6 text-sm text-ink-3">Everything you need, in one store.</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {cats.map((c) => (
          <Link key={c.id} href={`/c/${c.slug}`} className="group relative flex h-36 overflow-hidden rounded-3xl p-5 transition hover:-translate-y-0.5 hover:shadow-lift" style={{ background: c.bg }}>
            <div className="relative z-10 max-w-[65%]"><div className="font-display text-[17px] font-extrabold leading-tight" style={{ color: c.accent }}>{c.name}</div><div className="mt-1 text-xs text-ink-2">{products.filter((p) => p.categoryId === c.id && p.active).length} products</div></div>
            <Image src={c.image} alt="" width={110} height={110} className="absolute -bottom-2 -right-2 h-24 w-24 object-contain transition duration-500 group-hover:scale-110 sm:h-28 sm:w-28" />
          </Link>
        ))}
      </div>
    </div>
  );
}
