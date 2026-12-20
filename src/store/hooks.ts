'use client';
import { useMemo } from 'react';
import { useDB } from './db';
import { useShop } from './shop';
import { computeTotals, findZone, type Line } from '@/lib/pricing';

export function useMe() {
  const userId = useShop((s) => s.userId);
  const customers = useDB((s) => s.customers);
  return useMemo(() => customers.find((c) => c.id === userId) ?? null, [customers, userId]);
}
export function useProductMap() {
  const products = useDB((s) => s.products);
  return useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
}
export function useCartLines(): Line[] {
  const cart = useShop((s) => s.cart);
  const map = useProductMap();
  return useMemo(() => cart.flatMap((c) => { const p = map.get(c.productId); return p ? [{ product: p, variantId: c.variantId, qty: c.qty }] : []; }), [cart, map]);
}
export function useTotals(opts?: { express?: boolean; pincode?: string }) {
  const lines = useCartLines();
  const code = useShop((s) => s.coupon);
  const pin = useShop((s) => s.pincode);
  const coupons = useDB((s) => s.coupons);
  const zones = useDB((s) => s.zones);
  const handlingFee = useDB((s) => s.settings.handlingFee);
  const zone = findZone(zones, opts?.pincode ?? pin);
  const coupon = coupons.find((c) => c.code.toUpperCase() === code.toUpperCase());
  const t = computeTotals(lines, { coupon, zone, express: opts?.express, handlingFee });
  if (code && !coupon) { t.couponMsg = 'This coupon code does not exist'; t.couponValid = false; }
  return { lines, zone, coupon, code, ...t };
}
