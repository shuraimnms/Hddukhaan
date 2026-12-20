'use client';
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useShop } from '@/store/shop';
import { useMe } from '@/store/hooks';
export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const hydrated = useShop((s) => s.hydrated);
  const me = useMe();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => { if (hydrated && !me) router.replace(`/login?next=${encodeURIComponent(path)}`); }, [hydrated, me, router, path]);
  if (!hydrated || !me) return <div className="container-x py-16"><div className="skeleton mx-auto h-8 w-48" /><div className="skeleton mx-auto mt-4 h-40 max-w-xl" /></div>;
  return <>{children}</>;
}
