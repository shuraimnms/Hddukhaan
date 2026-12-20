'use client';
import { Heart } from 'lucide-react';
import { toast } from 'sonner';
import { useShop } from '@/store/shop';
export default function WishButton({ id, className = '' }: { id: string; className?: string }) {
  const on = useShop((s) => s.hydrated && s.wishlist.includes(id));
  const toggle = useShop((s) => s.toggleWish);
  return (
    <button aria-label={on ? 'Remove from wishlist' : 'Add to wishlist'} onClick={(e) => { e.preventDefault(); e.stopPropagation(); const a = toggle(id); toast(a ? 'Saved to wishlist' : 'Removed from wishlist', { duration: 1400 }); }}
      className={`grid h-8 w-8 place-items-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110 ${className}`}>
      <Heart size={16} className={on ? 'animate-pop fill-rose-500 text-rose-500' : 'text-ink-3'} />
    </button>
  );
}
