'use client';
import { useEffect, useState } from 'react';
export default function Countdown() {
  const [t, setT] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => { const d = new Date(); const end = new Date(d); end.setHours(23, 59, 59, 999); setT(Math.max(0, end.getTime() - d.getTime())); };
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, []);
  const s = Math.floor((t ?? 0) / 1000);
  const parts = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((x) => String(x).padStart(2, '0'));
  return (
    <div className="flex items-center gap-1 font-display font-bold" suppressHydrationWarning>
      {parts.map((p, i) => <span key={i} className="flex items-center gap-1"><span className="grid h-8 w-9 place-items-center rounded-lg bg-ink text-sm text-white tabular-nums">{t === null ? '--' : p}</span>{i < 2 && <span className="text-ink">:</span>}</span>)}
    </div>
  );
}
