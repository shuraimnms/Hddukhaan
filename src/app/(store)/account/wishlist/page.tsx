'use client';
import { useShop } from '@/store/shop';
import { useProductMap } from '@/store/hooks';
import ProductCard from '@/components/store/ProductCard';
import { Empty, SkeletonGrid } from '@/components/ui/misc';
export default function Wishlist() {
  const hydrated = useShop((s) => s.hydrated);
  const ids = useShop((s) => s.wishlist);
  const map = useProductMap();
  const list = ids.map((id) => map.get(id)).filter((p): p is NonNullable<typeof p> => !!p && p.active);
  return (
    <div className="container-x px-0 py-0">
      <h1 className="mb-4 text-2xl font-extrabold">My wishlist</h1>
      {!hydrated ? <SkeletonGrid n={4} /> : !list.length ? <div className="card"><Empty title="Your wishlist is empty" text="Tap the heart on any product to save it here." cta="Explore products" href="/" /></div> : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </div>
  );
}
