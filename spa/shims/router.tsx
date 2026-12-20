import { createContext, useContext, useEffect, useState } from 'react';
type Loc = { path: string; search: string };
const read = (): Loc => { const h = window.location.hash.slice(1) || '/'; const i = h.indexOf('?'); return { path: (i >= 0 ? h.slice(0, i) : h) || '/', search: i >= 0 ? h.slice(i + 1) : '' }; };
let listeners: (() => void)[] = [];
if (typeof window !== 'undefined') window.addEventListener('hashchange', () => listeners.forEach((l) => l()));
export function useLoc() {
  const [loc, setLoc] = useState(read);
  useEffect(() => { const l = () => setLoc(read()); listeners.push(l); return () => { listeners = listeners.filter((x) => x !== l); }; }, []);
  return loc;
}
export const ParamsCtx = createContext<Record<string, string>>({});
export function go(href: string, replace = false) {
  if (/^https?:/.test(href)) { window.open(href, '_blank'); return; }
  const target = '#' + (href.startsWith('#') ? href.slice(1) : href);
  if (replace) window.location.replace(target); else window.location.hash = target.slice(1);
  window.scrollTo({ top: 0 });
}
export const useRouter = () => ({ push: (h: string) => go(h), replace: (h: string) => go(h, true), back: () => window.history.back(), refresh: () => {}, prefetch: () => {} });
export const usePathname = () => useLoc().path;
export const useSearchParams = () => new URLSearchParams(useLoc().search);
export function useParams<T extends Record<string, string>>() { return useContext(ParamsCtx) as T; }
export function notFound(): never { throw new Error('not found'); }
export function redirect(h: string): never { go(h, true); throw new Error('redirect'); }
