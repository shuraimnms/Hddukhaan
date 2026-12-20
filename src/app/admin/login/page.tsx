'use client';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, Loader2, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { LogoMark } from '@/components/ui/Logo';
import { ADMIN_HASH, ADMIN_SESSION_KEY, IS_STATIC } from '@/lib/demoMode';
import { sha256 } from '@/lib/format';
function Inner() {
  const router = useRouter();
  const sp = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setBusy(true);
    if (IS_STATIC) {
      await new Promise((r) => setTimeout(r, 400));
      const h = await sha256(`${email.trim().toLowerCase()}:${password}`);
      setBusy(false);
      if (!ADMIN_HASH || h !== ADMIN_HASH) return setErr('Invalid email or password');
      try { sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify({ exp: Date.now() + 12 * 3600_000 })); } catch { (window as unknown as { __hdAdmin?: number }).__hdAdmin = Date.now() + 12 * 3600_000; }
      return router.replace('/admin');
    }
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setErr(j.error || 'Login failed');
    const next = sp.get('next');
    router.replace(next && next.startsWith('/admin') ? next : '/admin');
    router.refresh();
  };
  return (
    <div className="grid min-h-screen place-items-center bg-ink p-4">
      <div className="absolute inset-0 overflow-hidden"><div className="absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-brand-600/30 blur-[120px]" /><div className="absolute -right-40 bottom-0 h-[400px] w-[400px] rounded-full bg-[#C8F169]/10 blur-[120px]" /></div>
      <form onSubmit={submit} className="relative w-full max-w-sm rounded-[28px] bg-white p-7 shadow-2xl">
        <div className="flex items-center gap-2"><LogoMark /><div><div className="font-display text-lg font-extrabold">HD Dukaan</div><div className="text-xs text-ink-3">Store admin console</div></div></div>
        <h1 className="mt-6 text-2xl font-extrabold">Admin sign in</h1>
        <p className="mt-1 text-sm text-ink-3">Restricted to store administrators.</p>
        <div className="mt-5 space-y-3">
          <div><label className="label" htmlFor="em">Email</label><input id="em" type="email" autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <div><label className="label" htmlFor="pw">Password</label><div className="relative"><input id="pw" type={show ? 'text' : 'password'} autoComplete="current-password" className="input pr-10" value={password} onChange={(e) => setPassword(e.target.value)} required /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-3" aria-label="Toggle password">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></div>
        </div>
        {err && <p className="mt-3 rounded-xl bg-red-50 p-2.5 text-sm text-red-700">{err}</p>}
        <button disabled={busy} className="btn-primary mt-5 h-12 w-full text-base">{busy ? <Loader2 className="animate-spin" size={18} /> : <Lock size={16} />}Sign in</button>
        <div className="mt-4 flex items-center gap-1.5 text-xs text-ink-3"><ShieldCheck size={14} className="text-brand-600" />{IS_STATIC ? 'Demo preview: password is stored only as a secure hash.' : 'Credentials are checked on the server.'}</div>
        <Link href="/" className="mt-4 block text-center text-sm font-semibold text-brand-700">Back to store</Link>
      </form>
    </div>
  );
}
export default function AdminLogin() { return <Suspense><Inner /></Suspense>; }
