'use client';
import { create } from 'zustand';
import { statusLabel, statusTone } from '@/lib/format';
export const useAdminUI = create<{ storeId: string; setStore: (s: string) => void }>((set) => ({ storeId: 'all', setStore: (storeId) => set({ storeId }) }));
export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-extrabold">{title}</h1>{sub && <p className="text-sm text-ink-3">{sub}</p>}</div><div className="flex flex-wrap items-center gap-2">{children}</div></div>;
}
export function StatusBadge({ s }: { s: string }) { return <span className={`badge whitespace-nowrap ${statusTone(s)}`}>{statusLabel[s] ?? s}</span>; }
export function Th({ children, className = '' }: { children?: React.ReactNode; className?: string }) { return <th className={`whitespace-nowrap px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wide text-ink-3 ${className}`}>{children}</th>; }
export function Td({ children, className = '' }: { children?: React.ReactNode; className?: string }) { return <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>; }
export function TableWrap({ children }: { children: React.ReactNode }) { return <div className="card overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-sm">{children}</table></div></div>; }
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (b: boolean) => void; label?: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-brand-600' : 'bg-ink-4/40'}`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} /></button>;
}
export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) { return <div><label className="label">{label}</label>{children}{hint && <p className="mt-1 text-[11px] text-ink-3">{hint}</p>}</div>; }
export function Stat({ label, value, sub, icon: I, tone = 'brand' }: { label: string; value: React.ReactNode; sub?: React.ReactNode; icon: React.ElementType; tone?: 'brand' | 'blue' | 'amber' | 'violet' | 'rose' | 'slate' }) {
  const t = { brand: 'bg-brand-50 text-brand-700', blue: 'bg-blue-50 text-blue-700', amber: 'bg-amber-50 text-amber-700', violet: 'bg-violet-50 text-violet-700', rose: 'bg-rose-50 text-rose-700', slate: 'bg-slate-100 text-slate-700' }[tone];
  return <div className="card p-4"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-ink-3">{label}</span><span className={`grid h-9 w-9 place-items-center rounded-xl ${t}`}><I size={18} /></span></div><div className="mt-2 font-display text-2xl font-extrabold">{value}</div>{sub && <div className="mt-0.5 text-xs text-ink-3">{sub}</div>}</div>;
}
export async function fileToDataUrl(file: File, max = 480): Promise<string> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
  const s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c.toDataURL('image/webp', 0.82);
}
export function downloadCSV(name: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = name; a.click(); URL.revokeObjectURL(a.href);
}
