'use client';
import { Suspense, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useDB } from '@/store/db';
import { searchProducts } from '@/lib/catalog';
import Listing from '@/components/store/Listing';
import SearchBox from '@/components/store/SearchBox';
import { SkeletonGrid } from '@/components/ui/misc';
const TAGS: Record<string, string> = { bestseller: 'Best sellers', trending: 'Trending now', daily: 'Daily essentials', flash: 'Flash deals', organic: 'Organic picks', new: 'New arrivals' };
function Inner() {
  const sp = useSearchParams();
  const q = sp.get('q') ?? ''; const brand = sp.get('brand') ?? undefined; const tag = sp.get('tag') ?? ''; const sort = sp.get('sort') ?? 'popular';
  const products = useDB((s) => s.products);
  const cats = useDB((s) => s.categories);
  const list = useMemo(() => {
    let r = products.filter((p) => p.active);
    if (tag) r = r.filter((p) => p.tags.includes(tag));
    if (brand) r = r.filter((p) => p.brand === brand);
    if (q) r = searchProducts(r, q, cats);
    return r;
  }, [products, cats, q, brand, tag]);
  const title = q ? `Results for "${q}"` : brand ? brand : tag ? TAGS[tag] ?? 'Products' : sort === 'newest' ? 'New arrivals' : 'All products';
  return (
    <div className="container-x py-6">
      <div className="mb-5 md:hidden"><SearchBox /></div>
      <h1 className="mb-5 text-2xl font-extrabold">{title}</h1>
      <Listing key={`${q}|${brand}|${tag}`} products={list} initialSort={q ? 'popular' : sort} />
    </div>
  );
}
export default function SearchPage() { return <Suspense fallback={<div className="container-x py-6"><SkeletonGrid /></div>}><Inner /></Suspense>; }
