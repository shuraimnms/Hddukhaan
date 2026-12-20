'use client';
import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
import { DEMO_CUSTOMER } from '@/lib/seed';
import { sha256, uid } from '@/lib/format';
import { LogoMark } from '@/components/ui/Logo';

function Inner({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get('next') || '/account';
  const login = useShop((s) => s.login);
  const customers = useDB((s) => s.customers);
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const done = (id: string, name: string) => { login(id); toast.success(`Welcome${mode === 'signup' ? '' : ' back'}, ${name.split(' ')[0]}!`); router.replace(next.startsWith('/') ? next : '/account'); };
  const demo = () => { setF({ ...f, email: DEMO_CUSTOMER.email, password: DEMO_CUSTOMER.password }); setTimeout(() => done(DEMO_CUSTOMER.id, DEMO_CUSTOMER.name), 250); };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (mode === 'signup' && f.name.trim().length < 2) er.name = 'Enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email address';
    if (mode === 'signup' && !/^[6-9]\d{9}$/.test(f.phone)) er.phone = 'Enter a valid 10-digit mobile number';
    if (f.password.length < 6) er.password = 'Password must be at least 6 characters';
    setErr(er); if (Object.keys(er).length) return;
    setBusy(true);
    const email = f.email.trim().toLowerCase();
    const hash = await sha256(f.password);
    await new Promise((r) => setTimeout(r, 450));
    const ex = customers.find((c) => c.email.toLowerCase() === email);
    if (mode === 'login') {
      const ok = ex && ((ex.id === DEMO_CUSTOMER.id && f.password === DEMO_CUSTOMER.password) || (ex.passHash && ex.passHash === hash));
      setBusy(false);
      if (!ok) return setErr({ password: 'Email or password is incorrect' });
      if (ex!.blocked) return setErr({ password: 'This account is blocked by the store' });
      return done(ex!.id, ex!.name);
    }
    if (ex) { setBusy(false); return setErr({ email: 'An account with this email already exists. Please log in.' }); }
    const id = uid('u');
    useDB.getState().upsert('customers', { id, name: f.name.trim(), email, phone: f.phone, passHash: hash, createdAt: new Date().toISOString(), tier: 'New' });
    useDB.getState().notify(id, 'Welcome to HD Dukaan 🎉', 'Use WELCOME100 for ₹100 off on your first order above ₹499.', '/deals');
    setBusy(false);
    done(id, f.name);
  };
  const field = (k: keyof typeof f, label: string, type = 'text', extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={k}>{label}</label>
      <div className="relative">
        <input id={k} type={k === 'password' && show ? 'text' : type} value={f[k]} onChange={(e) => setF({ ...f, [k]: k === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value })} className={`input ${err[k] ? 'border-red-400' : ''}`} {...extra} />
        {k === 'password' && <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-3" aria-label="Toggle password">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>}
      </div>
      {err[k] && <p className="mt-1 text-xs text-red-600">{err[k]}</p>}
    </div>
  );
  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-[28px] bg-white shadow-lift md:grid-cols-2">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-700 to-brand-900 p-8 text-white md:flex">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#C8F169]/25 blur-3xl" />
          <div className="relative flex items-center gap-2"><LogoMark /><span className="font-display text-xl font-extrabold">HD Dukaan</span></div>
          <div className="relative">
            <div className="mb-4 flex -space-x-3">{['/img/p/shimla-red-apples-1.webp', '/img/p/toned-milk-1.webp', '/img/p/brown-bread-1.webp', '/img/p/farm-fresh-eggs-1.webp'].map((s) => <span key={s} className="grid h-14 w-14 place-items-center rounded-full bg-white/15 ring-2 ring-brand-800 backdrop-blur">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={s} alt="" className="h-10 w-10" /></span>)}</div>
            <h2 className="text-3xl font-extrabold leading-tight">Groceries & essentials,<br />delivered in minutes.</h2>
            <p className="mt-2 text-sm text-white/75">Track orders, save addresses, reorder favourites and get exclusive offers.</p>
          </div>
          <div className="relative text-xs text-white/50">Designed & Developed by NEXTROVA LABS</div>
        </div>
        <div className="p-6 sm:p-9">
          <h1 className="text-2xl font-extrabold">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
          <p className="mt-1 text-sm text-ink-3">{mode === 'login' ? 'Log in to continue shopping.' : 'It takes less than a minute.'}</p>
          <button type="button" onClick={demo} className="mt-5 flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50 p-3 text-left transition hover:border-brand-500">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white"><Sparkles size={18} /></span>
            <span className="text-sm leading-tight"><span className="block font-bold text-brand-800">One-tap demo customer login</span><span className="text-xs text-ink-3">{DEMO_CUSTOMER.email} · {DEMO_CUSTOMER.password}</span></span>
          </button>
          <div className="my-5 flex items-center gap-3 text-xs text-ink-4"><span className="h-px flex-1 bg-line" />or continue with email<span className="h-px flex-1 bg-line" /></div>
          <form onSubmit={submit} className="space-y-4" noValidate>
            {mode === 'signup' && field('name', 'Full name', 'text', { autoComplete: 'name', placeholder: 'Your name' })}
            {field('email', 'Email', 'email', { autoComplete: 'email', placeholder: 'you@example.com' })}
            {mode === 'signup' && field('phone', 'Mobile number', 'tel', { inputMode: 'numeric', placeholder: '10-digit mobile' })}
            {field('password', 'Password', 'password', { autoComplete: mode === 'login' ? 'current-password' : 'new-password', placeholder: '••••••' })}
            <button disabled={busy} className="btn-primary h-12 w-full text-base">{busy ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}</button>
          </form>
          <p className="mt-5 text-center text-sm text-ink-3">{mode === 'login' ? <>New to HD Dukaan? <Link href={`/signup?next=${encodeURIComponent(next)}`} className="font-semibold text-brand-700">Create an account</Link></> : <>Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-brand-700">Log in</Link></>}</p>
          <p className="mt-3 text-center text-[11px] text-ink-4">Demo store: accounts are saved only in this browser.</p>
        </div>
      </div>
    </div>
  );
}
export default function AuthCard({ mode }: { mode: 'login' | 'signup' }) { return <Suspense><Inner mode={mode} /></Suspense>; }
