import Link from 'next/link';
import Image from 'next/image';
import { BRANDS } from '@/lib/catalog';
export const metadata = { title: 'Brands' };
export default function Brands() {
  return (
    <div className="container-x py-6">
      <h1 className="text-2xl font-extrabold">Shop by brand</h1>
      <p className="mb-6 text-sm text-ink-3">{BRANDS.length} brands available at HD Dukaan (sample brands for this demo)</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {BRANDS.map((b) => (
          <Link key={b.slug} href={`/search?brand=${encodeURIComponent(b.name)}`} className="card flex flex-col items-center p-4 text-center transition hover:-translate-y-0.5 hover:shadow-lift">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-canvas"><Image src={b.image} alt="" width={44} height={44} /></span>
            <span className="mt-2 text-sm font-bold">{b.name}</span><span className="text-[11px] text-ink-3">{b.count} products</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
