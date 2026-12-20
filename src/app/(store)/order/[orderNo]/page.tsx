'use client';
import { Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import RequireAuth from '@/components/store/RequireAuth';
import OrderView from '@/components/store/OrderView';
import { Empty } from '@/components/ui/misc';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
function Inner() {
  const { orderNo } = useParams<{ orderNo: string }>();
  const sp = useSearchParams();
  const userId = useShop((s) => s.userId);
  const o = useDB((s) => s.orders.find((x) => x.orderNo === orderNo));
  if (!o || o.userId !== userId) return <div className="container-x py-10"><Empty title="Order not found" text="Log in with the account that placed this order." cta="My orders" href="/account/orders" /></div>;
  return <div className="container-x py-6"><Link href="/account/orders" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-ink-3 hover:text-ink"><ChevronLeft size={16} />My orders</Link><OrderView o={o} celebrate={sp.get('placed') === '1'} /></div>;
}
export default function OrderPage() { return <RequireAuth><Suspense><Inner /></Suspense></RequireAuth>; }
