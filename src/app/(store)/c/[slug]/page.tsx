'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { useDB } from '@/store/db';
import Listing from '@/components/store/Listing';
import { Empty } from '@/components/ui/misc';
export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const cats = useDB((s) => s.categories).filter((c) => c.active).sort((a, b) => a.sort - b.sort);
  const cat = cats.find((c) => c.slug === slug);
  const products = useDB((s) => s.products).filter((p) => p.active && p.categoryId === cat?.id);
  if (!cat) return <div className="container-x py-10"><Empty title="Category not found" text="It may have been renamed or hidden by the store." cta="See all categories" href="/categories" /></div>;
  return (
    <div className="container-x py-5">
      <div className="mb-4 flex items-center gap-1 text-xs text-ink-3"><Link href="/" className="hover:text-ink">Home</Link><ChevronRight size={12} /><Link href="/categories" className="hover:text-ink">Categories</Link><ChevronRight size={12} /><span className="text-ink">{cat.name}</span></div>
      <div className="relative mb-6 flex items-center justify-between overflow-hidden rounded-3xl p-6 sm:p-8" style={{ background: cat.bg }}>
        <div><h1 className="text-2xl font-extrabold sm:text-3xl" style={{ color: cat.accent }}>{cat.name}</h1><p className="mt-1 text-sm text-ink-2">{cat.tagline} · {products.length} products</p></div>
        <Image src={cat.image} alt="" width={120} height={120} className="h-20 w-20 object-contain drop-shadow-xl sm:h-28 sm:w-28" priority />
      </div>
      <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {cats.map((c) => <Link key={c.id} href={`/c/${c.slug}`} className={`chip shrink-0 py-2 ${c.id === cat.id ? 'chip-active' : ''}`}><Image src={c.image} alt="" width={18} height={18} />{c.name}</Link>)}
      </div>
      <Listing products={products} />
    </div>
  );
}
