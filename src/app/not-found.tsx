import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-canvas p-6 text-center">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/ui-basket.webp" alt="" className="mx-auto h-32 w-32" />
        <h1 className="mt-4 text-3xl font-extrabold">Page not found</h1>
        <p className="mt-1 text-ink-3">This aisle seems empty. Let&apos;s get you back to the store.</p>
        <Link href="/" className="btn-primary mt-6">Go to HD Dukaan</Link>
      </div>
    </div>
  );
}
