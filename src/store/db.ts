'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Address, Banner, Category, Coupon, Customer, DeliverySlot, DeliveryZone, Notice, Order, OrderEvent, OrderStatus, Product, ReturnRequest, Rider, Settings, Store, Ticket } from '@/lib/types';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '@/lib/catalog';
import { BANNERS, COUPONS, RIDERS, SLOTS, STORES, ZONES, buildSeed } from '@/lib/seed';
import { uid } from '@/lib/format';

type Data = {
  products: Product[]; categories: Category[]; coupons: Coupon[]; zones: DeliveryZone[]; slots: DeliverySlot[]; banners: Banner[];
  riders: Rider[]; stores: Store[]; customers: Customer[]; addresses: Address[]; orders: Order[]; returns: ReturnRequest[];
  notices: Notice[]; tickets: Ticket[]; newsletter: string[]; settings: Settings;
};
const fresh = (): Data => {
  const s = buildSeed();
  return { products: SEED_PRODUCTS, categories: SEED_CATEGORIES, coupons: COUPONS, zones: ZONES, slots: SLOTS, banners: BANNERS, riders: RIDERS, stores: STORES, newsletter: [], ...s };
};
type Actions = {
  upsert: <K extends keyof Data>(k: K, item: Data[K] extends Array<infer U> ? U : never) => void;
  remove: (k: keyof Data, id: string) => void;
  setStock: (productId: string, variantId: string, stock: number, storeId?: string) => void;
  placeOrder: (o: Omit<Order, 'id' | 'orderNo' | 'events' | 'status' | 'createdAt'>) => Order;
  setOrderStatus: (orderNo: string, status: OrderStatus, note?: string, by?: string) => void;
  addOrderEvent: (orderNo: string, ev: Omit<OrderEvent, 'at'>) => void;
  patchOrder: (orderNo: string, patch: Partial<Order>) => void;
  cancelOrder: (orderNo: string, by: string, reason?: string) => void;
  requestReturn: (r: Omit<ReturnRequest, 'id' | 'status' | 'createdAt'>) => void;
  setReturnStatus: (id: string, status: ReturnRequest['status']) => void;
  notify: (userId: string, title: string, body: string, href?: string) => void;
  markNoticesRead: (userId: string) => void;
  setSettings: (p: Partial<Settings>) => void;
  reset: () => void;
};

export const useDB = create<Data & Actions>()(
  persist(
    (set, get) => ({
      ...fresh(),
      upsert: (k, item) => set((s) => {
        const arr = s[k] as unknown as { id: string }[];
        const it = item as unknown as { id: string };
        const i = arr.findIndex((x) => x.id === it.id);
        const next = i >= 0 ? arr.map((x) => (x.id === it.id ? it : x)) : [it, ...arr];
        return { [k]: next } as Partial<Data>;
      }),
      remove: (k, id) => set((s) => ({ [k]: (s[k] as unknown as { id: string }[]).filter((x) => x.id !== id) }) as Partial<Data>),
      setStock: (pid, vid, stock, storeId = 's1') => set((s) => ({ products: s.products.map((p) => (p.id !== pid ? p : { ...p, variants: p.variants.map((v) => (v.id !== vid ? v : storeId === 's1' ? { ...v, stock: Math.max(0, stock) } : { ...v, storeStock: { ...(v.storeStock ?? {}), [storeId]: Math.max(0, stock) } })) })) })),
      placeOrder: (o) => {
        const orderNo = 'HD' + (24581 + get().orders.length + Math.floor(Math.random() * 900) + 100);
        const at = new Date().toISOString();
        const order: Order = { ...o, id: uid('o'), orderNo, status: 'placed', createdAt: at, events: [{ status: 'placed', note: o.paymentMethod === 'cod' ? 'Order placed. Pay cash on delivery.' : 'Order placed. Demo payment selected.', at, by: 'Customer' }] };
        set((s) => ({
          orders: [order, ...s.orders],
          products: s.products.map((p) => {
            const its = o.items.filter((i) => i.productId === p.id);
            if (!its.length) return p;
            return { ...p, popularity: p.popularity + its.length * 5, variants: p.variants.map((v) => { const it = its.find((i) => i.variantId === v.id); return it ? { ...v, stock: Math.max(0, v.stock - it.qty) } : v; }) };
          }),
          coupons: o.couponCode ? s.coupons.map((c) => (c.code === o.couponCode ? { ...c, uses: c.uses + 1 } : c)) : s.coupons,
        }));
        get().notify(o.userId, `Order ${orderNo} placed`, `We have received your order of ${o.items.length} item(s). You can track it anytime.`, `/order/${orderNo}`);
        return order;
      },
      setOrderStatus: (orderNo, status, note, by = 'Store admin') => {
        const o = get().orders.find((x) => x.orderNo === orderNo);
        if (!o || o.status === status) return;
        const at = new Date().toISOString();
        let paymentStatus = o.paymentStatus;
        if (status === 'delivered' && o.paymentMethod === 'cod') paymentStatus = 'cod_collected';
        if (status === 'cancelled') paymentStatus = o.paymentStatus === 'demo_simulated' ? 'refund_processing' : 'not_charged';
        const events: OrderEvent[] = [...o.events, { status, note: note || 'Status updated by store', at, by }];
        if (status === 'cancelled' && paymentStatus === 'refund_processing') events.push({ status: 'refund_processing', note: 'Refund initiated to original payment method (demo, no real money moves)', at, by: 'System' });
        set((s) => ({ orders: s.orders.map((x) => (x.orderNo === orderNo ? { ...x, status, paymentStatus, events } : x)) }));
        const msg: Record<string, string> = { confirmed: 'Your order is confirmed by the store.', processing: 'We are picking your items.', packed: 'Your order is packed and ready.', out_for_delivery: 'Your order is out for delivery.', delivered: 'Your order has been delivered. Enjoy!', cancelled: 'Your order has been cancelled.' };
        get().notify(o.userId, `Order ${orderNo}: ${status.replace(/_/g, ' ')}`, msg[status] ?? 'Order updated', `/order/${orderNo}`);
      },
      addOrderEvent: (orderNo, ev) => set((s) => ({ orders: s.orders.map((x) => (x.orderNo === orderNo ? { ...x, events: [...x.events, { ...ev, at: new Date().toISOString() }] } : x)) })),
      patchOrder: (orderNo, patch) => set((s) => ({ orders: s.orders.map((x) => (x.orderNo === orderNo ? { ...x, ...patch } : x)) })),
      cancelOrder: (orderNo, by, reason) => {
        const o = get().orders.find((x) => x.orderNo === orderNo);
        if (!o) return;
        // put stock back
        set((s) => ({ products: s.products.map((p) => ({ ...p, variants: p.variants.map((v) => { const it = o.items.find((i) => i.variantId === v.id); return it ? { ...v, stock: v.stock + it.qty } : v; }) })) }));
        get().setOrderStatus(orderNo, 'cancelled', reason ? `Cancelled: ${reason}` : 'Cancelled', by);
      },
      requestReturn: (r) => {
        const rr: ReturnRequest = { ...r, id: uid('rt'), status: 'requested', createdAt: new Date().toISOString() };
        set((s) => ({ returns: [rr, ...s.returns] }));
        get().addOrderEvent(r.orderNo, { status: 'return_requested', note: `Return requested: ${r.reason}`, by: 'Customer' });
        get().notify(r.userId, 'Return request received', `We will review your return for order ${r.orderNo} within 24 hours.`, `/account/orders/${r.orderNo}`);
      },
      setReturnStatus: (id, status) => {
        const r = get().returns.find((x) => x.id === id);
        if (!r) return;
        set((s) => ({ returns: s.returns.map((x) => (x.id === id ? { ...x, status } : x)) }));
        if (status === 'approved') {
          get().addOrderEvent(r.orderNo, { status: 'refund_processing', note: `Return approved. Refund of ₹${r.amount} processing (demo).`, by: 'Store admin' });
          get().patchOrder(r.orderNo, { paymentStatus: 'refund_processing' });
        }
        if (status === 'refunded') {
          get().addOrderEvent(r.orderNo, { status: 'refunded', note: `Refund of ₹${r.amount} marked complete (demo, no real money moved).`, by: 'Store admin' });
          get().patchOrder(r.orderNo, { paymentStatus: 'refunded' });
        }
        get().notify(r.userId, `Return ${status}`, `Your return for order ${r.orderNo} is ${status}.`, `/account/orders/${r.orderNo}`);
      },
      notify: (userId, title, body, href) => set((s) => ({ notices: [{ id: uid('n'), userId, title, body, href, read: false, at: new Date().toISOString() }, ...s.notices] })),
      markNoticesRead: (userId) => set((s) => ({ notices: s.notices.map((n) => (n.userId === userId ? { ...n, read: true } : n)) })),
      setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      reset: () => set(fresh()),
    }),
    { name: 'hd-dukaan-db-v1', storage: createJSONStorage(() => localStorage), skipHydration: true, version: 1 },
  ),
);
