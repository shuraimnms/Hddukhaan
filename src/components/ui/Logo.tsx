import Link from 'next/link';
export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <defs>
        <linearGradient id="hdg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1DB46A" /><stop offset="1" stopColor="#08623A" /></linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#hdg)" />
      <path d="M15 19.5h18l-1.6 14.2a3 3 0 0 1-3 2.6h-8.8a3 3 0 0 1-3-2.6L15 19.5Z" fill="#fff" />
      <path d="M19 19.5v-2.2a5 5 0 0 1 10 0v2.2" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <text x="24" y="31.6" textAnchor="middle" fontFamily="Plus Jakarta Sans Variable, Inter, sans-serif" fontWeight="800" fontSize="9" fill="#0B8049">HD</text>
      <circle cx="38" cy="10" r="3" fill="#C8F169" />
    </svg>
  );
}
export default function Logo({ light = false, href = '/' }: { light?: boolean; href?: string }) {
  return (
    <Link href={href} className="flex shrink-0 items-center gap-2" aria-label="HD Dukaan home">
      <LogoMark />
      <span className="leading-none">
        <span className={`block font-display text-[19px] font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>HD Dukaan</span>
        <span className={`hidden text-[10.5px] font-medium sm:block ${light ? 'text-white/70' : 'text-ink-3'}`}>Everything You Need. One Store.</span>
      </span>
    </Link>
  );
}
