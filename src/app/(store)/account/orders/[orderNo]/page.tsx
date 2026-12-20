'use client';
import { useParams } from 'next/navigation';
import RequireAuth from '@/components/store/RequireAuth';
import OrderView from '@/components/store/OrderView';
import { Empty } from '@/components/ui/misc';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
function Inner() {
  const { orderNo } = useParams<{ orderNo: string }>();
  const userId = useShop((s) => s.userId);
  const o = useDB((s) => s.orders.find((x) => x.orderNo === orderNo));
  if (!o || o.userId !== userId) return <div className="card"><Empty title="Order not found" cta="My orders" href="/account/orders" /></div>;
  return <OrderView o={o} />;
}
export default function Page() { return <RequireAuth><Inner /></RequireAuth>; }
