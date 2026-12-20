'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { Bell } from 'lucide-react';
import RequireAuth from '@/components/store/RequireAuth';
import { Empty } from '@/components/ui/misc';
import { useMe } from '@/store/hooks';
import { useDB } from '@/store/db';
import { fmtDateTime } from '@/lib/format';
function Inner() {
  const me = useMe()!;
  const list = useDB((s) => s.notices).filter((n) => n.userId === me.id);
  const unread = list.filter((n) => !n.read).length;
  useEffect(() => { if (!unread) return; const t = setTimeout(() => useDB.getState().markNoticesRead(me.id), 2500); return () => clearTimeout(t); }, [unread, me.id]);
  return (
    <div>
      <h1 className="mb-4 text-2xl font-extrabold">Notifications</h1>
      {!list.length ? <div className="card"><Empty img="/img/ui-bell.webp" title="No notifications yet" /></div> : (
        <div className="card divide-y divide-line">{list.map((n) => (
          <Link key={n.id} href={n.href ?? '#'} className={`flex gap-3 p-4 transition hover:bg-canvas ${!n.read ? 'bg-brand-50/40' : ''}`}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700"><Bell size={17} /></span>
            <div className="min-w-0 flex-1"><div className="flex items-center gap-2 font-semibold">{n.title}{!n.read && <span className="h-2 w-2 rounded-full bg-rose-500" />}</div><div className="text-sm text-ink-2">{n.body}</div><div className="mt-0.5 text-xs text-ink-3">{fmtDateTime(n.at)}</div></div>
          </Link>))}</div>
      )}
    </div>
  );
}
export default function Page() { return <RequireAuth><Inner /></RequireAuth>; }
