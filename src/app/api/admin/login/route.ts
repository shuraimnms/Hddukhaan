import { NextResponse } from 'next/server';
import { COOKIE, signSession } from '@/lib/adminAuth';
const attempts = new Map<string, { n: number; t: number }>();
export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const a = attempts.get(ip);
  if (a && a.n >= 8 && Date.now() - a.t < 10 * 60_000) return NextResponse.json({ error: 'Too many attempts. Try again in a few minutes.' }, { status: 429 });
  const { email, password } = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
  const E = process.env.ADMIN_EMAIL, P = process.env.ADMIN_PASSWORD, S = process.env.ADMIN_SESSION_SECRET;
  if (!E || !P || !S) return NextResponse.json({ error: 'Admin login is not configured on this server.' }, { status: 503 });
  await new Promise((r) => setTimeout(r, 400));
  if (typeof email !== 'string' || typeof password !== 'string' || email.trim().toLowerCase() !== E.toLowerCase() || password !== P) {
    attempts.set(ip, { n: (a && Date.now() - a.t < 10 * 60_000 ? a.n : 0) + 1, t: Date.now() });
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }
  attempts.delete(ip);
  const res = NextResponse.json({ ok: true, email: E });
  res.cookies.set(COOKIE, await signSession(E, S), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 12 * 3600 });
  return res;
}
