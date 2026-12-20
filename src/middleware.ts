import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, verifySession } from '@/lib/adminAuth';
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === '/admin/login') return NextResponse.next();
  const who = await verifySession(req.cookies.get(COOKIE)?.value, process.env.ADMIN_SESSION_SECRET);
  if (!who) {
    const url = req.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = pathname !== '/admin' ? `?next=${encodeURIComponent(pathname)}` : '';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
export const config = { matcher: ['/admin', '/admin/:path*'] };
