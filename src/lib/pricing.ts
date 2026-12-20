import type { Coupon, DeliveryZone, Product } from './types';
export type Line = { product: Product; variantId: string; qty: number };
export function lineInfo(l: Line) {
  const v = l.product.variants.find((x) => x.id === l.variantId) ?? l.product.variants[0];
  return { v, total: v.price * l.qty, mrpTotal: v.mrp * l.qty };
}
export function findZone(zones: DeliveryZone[], pincode?: string) {
  if (!pincode) return undefined;
  return zones.find((z) => z.active && z.pincodes.includes(pincode.trim()));
}
export function couponCheck(c: Coupon | undefined, subtotal: number): { ok: boolean; msg: string } {
  if (!c) return { ok: false, msg: 'This coupon code does not exist' };
  if (!c.active) return { ok: false, msg: 'This coupon is no longer active' };
  if (new Date(c.expiresAt + 'T23:59:59') < new Date()) return { ok: false, msg: 'This coupon has expired' };
  if (subtotal < c.minOrder) return { ok: false, msg: `Add items worth ₹${c.minOrder - subtotal} more to use this coupon` };
  return { ok: true, msg: c.description };
}
export function computeTotals(lines: Line[], opts: { coupon?: Coupon; zone?: DeliveryZone; express?: boolean; handlingFee: number }) {
  const subtotal = lines.reduce((a, l) => a + lineInfo(l).total, 0);
  const mrpTotal = lines.reduce((a, l) => a + lineInfo(l).mrpTotal, 0);
  const tax = lines.reduce((a, l) => a + (lineInfo(l).total * l.product.gst) / (100 + l.product.gst), 0);
  let couponDiscount = 0; let freeDelivery = false;
  const cc = couponCheck(opts.coupon, subtotal);
  if (opts.coupon && cc.ok) {
    const c = opts.coupon;
    if (c.type === 'flat') couponDiscount = c.value;
    if (c.type === 'percent') couponDiscount = Math.min(Math.round((subtotal * c.value) / 100), c.maxDiscount ?? Infinity);
    if (c.type === 'free_delivery') freeDelivery = true;
  }
  couponDiscount = Math.min(couponDiscount, subtotal);
  const z = opts.zone;
  let deliveryFee = 0;
  if (z) {
    deliveryFee = freeDelivery || subtotal - couponDiscount >= z.freeAbove ? 0 : z.baseFee;
    if (opts.express && z.expressAvailable) deliveryFee += z.expressFee;
  }
  const handlingFee = lines.length ? opts.handlingFee : 0;
  const total = Math.max(0, subtotal - couponDiscount + deliveryFee + handlingFee);
  return { subtotal, mrpTotal, savings: mrpTotal - subtotal + couponDiscount, couponDiscount, couponValid: !!opts.coupon && cc.ok, couponMsg: opts.coupon ? cc.msg : '', deliveryFee, handlingFee, tax: Math.round(tax), total, freeAbove: z?.freeAbove };
}
