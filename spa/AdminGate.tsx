import { useEffect, useState } from 'react';
import { go } from './shims/router';
import { ADMIN_SESSION_KEY as ADMIN_KEY } from '@/lib/demoMode';
export function adminOk() { try { const v = JSON.parse(sessionStorage.getItem(ADMIN_KEY) || 'null'); return !!v && v.exp > Date.now(); } catch { return (window as unknown as { __hdAdmin?: number }).__hdAdmin! > Date.now(); } }
export default function AdminGate({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => { const a = adminOk(); setOk(a); if (!a) go('/admin/login', true); }, []);
  return ok ? <>{children}</> : null;
}
