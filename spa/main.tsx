import { StrictMode, Suspense, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import '../src/app/globals.css';
import Hydrator from '@/components/Hydrator';
import { ParamsCtx, useLoc } from './shims/router';
import StoreLayout from '../src/app/(store)/layout';
import AccountLayout from '../src/app/(store)/account/layout';
import AdminLayout from '../src/app/admin/(panel)/layout';
import AdminGate from './AdminGate';
import NotFound from '../src/app/not-found';
type R = [string, React.ComponentType, 'store' | 'account' | 'admin' | 'bare'];
const pages = import.meta.glob('../src/app/**/page.tsx', { eager: true }) as Record<string, { default: React.ComponentType }>;
const P = (f: string) => pages[`../src/app/${f}/page.tsx`].default;
const ROUTES: R[] = [
  ['/', P('(store)'), 'store'], ['/categories', P('(store)/categories'), 'store'], ['/deals', P('(store)/deals'), 'store'], ['/brands', P('(store)/brands'), 'store'],
  ['/c/:slug', P('(store)/c/[slug]'), 'store'], ['/p/:slug', P('(store)/p/[slug]'), 'store'], ['/search', P('(store)/search'), 'store'], ['/cart', P('(store)/cart'), 'store'],
  ['/checkout', P('(store)/checkout'), 'store'], ['/checkout/pay/:orderNo', P('(store)/checkout/pay/[orderNo]'), 'store'], ['/order/:orderNo', P('(store)/order/[orderNo]'), 'store'],
  ['/login', P('(store)/login'), 'store'], ['/signup', P('(store)/signup'), 'store'],
  ['/account', P('(store)/account'), 'account'], ['/account/orders', P('(store)/account/orders'), 'account'], ['/account/orders/:orderNo', P('(store)/account/orders/[orderNo]'), 'account'],
  ['/account/addresses', P('(store)/account/addresses'), 'account'], ['/account/wishlist', P('(store)/account/wishlist'), 'account'], ['/account/notifications', P('(store)/account/notifications'), 'account'],
  ['/account/returns', P('(store)/account/returns'), 'account'], ['/account/support', P('(store)/account/support'), 'account'],
  ['/about', P('(store)/about'), 'store'], ['/help', P('(store)/help'), 'store'], ['/terms', P('(store)/terms'), 'store'], ['/privacy', P('(store)/privacy'), 'store'], ['/refunds', P('(store)/refunds'), 'store'], ['/credits', P('(store)/credits'), 'store'],
  ['/admin/login', P('admin/login'), 'bare'],
  ...Object.keys(pages).filter((k) => k.includes('/admin/(panel)')).map((k): R => {
    const rel = k.replace('../src/app/admin/(panel)', '').replace('/page.tsx', '').replace(/\[(\w+)\]/g, ':$1');
    return ['/admin' + rel, pages[k].default, 'admin'];
  }),
];
function match(path: string): [R, Record<string, string>] | null {
  const segs = path.replace(/\/+$/, '').split('/');
  for (const r of ROUTES) {
    const ps = r[0].replace(/\/+$/, '').split('/');
    if (ps.length !== segs.length) continue;
    const params: Record<string, string> = {};
    if (ps.every((p, i) => (p.startsWith(':') ? ((params[p.slice(1)] = decodeURIComponent(segs[i])), true) : p === segs[i]))) return [r, params];
  }
  return null;
}
function App() {
  const { path } = useLoc();
  const m = useMemo(() => match(path || '/'), [path]);
  const [, force] = useState(0);
  useEffect(() => { window.scrollTo({ top: 0 }); force((x) => x + 1); }, [path]);
  if (!m) return <NotFound />;
  const [[, C, kind], params] = m;
  const page = <ParamsCtx.Provider value={params}><Suspense><C /></Suspense></ParamsCtx.Provider>;
  if (kind === 'bare') return page;
  if (kind === 'admin') return <AdminGate><AdminLayout>{page}</AdminLayout></AdminGate>;
  if (kind === 'account') return <StoreLayout><AccountLayout>{page}</AccountLayout></StoreLayout>;
  return <StoreLayout>{page}</StoreLayout>;
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Hydrator />
    <App />
    <Toaster position="top-center" richColors closeButton toastOptions={{ style: { borderRadius: 14, fontFamily: 'Inter Variable' } }} />
  </StrictMode>,
);
