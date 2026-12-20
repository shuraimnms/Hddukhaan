'use client';
import { useDB } from '@/store/db';
import { useAdminUI } from './ui';
export function useScopedOrders() {
  const orders = useDB((s) => s.orders);
  const storeId = useAdminUI((s) => s.storeId);
  return storeId === 'all' ? orders : orders.filter((o) => o.storeId === storeId);
}
export const revenueOf = (o: { status: string; total: number }) => (o.status === 'cancelled' ? 0 : o.total);
