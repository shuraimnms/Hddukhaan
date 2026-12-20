import { Star } from 'lucide-react';
import Link from 'next/link';
export function Stars({ value, count, small }: { value: number; count?: number; small?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 ${small ? 'text-[11px]' : 'text-xs'}`}>
      <span className="inline-flex items-center gap-0.5 rounded-md bg-brand-600 px-1.5 py-0.5 font-bold text-white"><Star size={small ? 9 : 11} fill="currentColor" />{value.toFixed(1)}</span>
      {count !== undefined && <span className="text-ink-3">({count.toLocaleString('en-IN')})</span>}
    </span>
  );
}
export function Empty({ img = '/img/ui-basket.webp', title, text, cta, href }: { img?: string; title: string; text?: string; cta?: string; href?: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center animate-fadeUp">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img} alt="" className="mb-4 h-28 w-28" />
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-ink-3">{text}</p>}
      {cta && href && <Link href={href} className="btn-primary mt-5">{cta}</Link>}
    </div>
  );
}
export function DemoBadge({ className = '' }: { className?: string }) {
  return <span className={`badge bg-amber-100 text-amber-800 ${className}`}>Demo mode</span>;
}
export function SkeletonGrid({ n = 10 }: { n?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="card p-3"><div className="skeleton aspect-square" /><div className="skeleton mt-3 h-3 w-3/4" /><div className="skeleton mt-2 h-3 w-1/2" /><div className="skeleton mt-4 h-8" /></div>
      ))}
    </div>
  );
}
export function Price({ price, mrp, big }: { price: number; mrp: number; big?: boolean }) {
  return (
    <span className="inline-flex items-baseline gap-1.5">
      <span className={`font-display font-extrabold text-ink ${big ? 'text-3xl' : 'text-[15px]'}`}>₹{price.toLocaleString('en-IN')}</span>
      {mrp > price && <span className={`text-ink-4 line-through ${big ? 'text-base' : 'text-xs'}`}>₹{mrp.toLocaleString('en-IN')}</span>}
    </span>
  );
}
