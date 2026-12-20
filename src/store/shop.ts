'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type CartItem = { productId: string; variantId: string; qty: number };
type Shop = {
  hydrated: boolean;
  userId: string | null;
  cart: CartItem[];
  wishlist: string[];
  recent: string[];
  pincode: string;
  area: string;
  coupon: string;
  cartOpen: boolean;
  locOpen: boolean;
  setHydrated: () => void;
  login: (id: string) => void;
  logout: () => void;
  add: (productId: string, variantId: string, qty?: number) => void;
  setQty: (productId: string, variantId: string, qty: number) => void;
  clearCart: () => void;
  toggleWish: (id: string) => boolean;
  viewed: (id: string) => void;
  setLocation: (pincode: string, area: string) => void;
  setCoupon: (c: string) => void;
  setCartOpen: (b: boolean) => void;
  setLocOpen: (b: boolean) => void;
};
export const useShop = create<Shop>()(
  persist(
    (set, get) => ({
      hydrated: false, userId: null, cart: [], wishlist: [], recent: [], pincode: '560038', area: 'Indiranagar, Bengaluru', coupon: '', cartOpen: false, locOpen: false,
      setHydrated: () => set({ hydrated: true }),
      login: (id) => set({ userId: id }),
      logout: () => set({ userId: null, coupon: '' }),
      add: (productId, variantId, qty = 1) => set((s) => {
        const ex = s.cart.find((c) => c.productId === productId && c.variantId === variantId);
        return { cart: ex ? s.cart.map((c) => (c === ex ? { ...c, qty: Math.min(20, c.qty + qty) } : c)) : [...s.cart, { productId, variantId, qty }] };
      }),
      setQty: (productId, variantId, qty) => set((s) => ({ cart: qty <= 0 ? s.cart.filter((c) => !(c.productId === productId && c.variantId === variantId)) : s.cart.map((c) => (c.productId === productId && c.variantId === variantId ? { ...c, qty: Math.min(20, qty) } : c)) })),
      clearCart: () => set({ cart: [], coupon: '' }),
      toggleWish: (id) => { const has = get().wishlist.includes(id); set({ wishlist: has ? get().wishlist.filter((x) => x !== id) : [id, ...get().wishlist] }); return !has; },
      viewed: (id) => set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 16) })),
      setLocation: (pincode, area) => set({ pincode, area }),
      setCoupon: (coupon) => set({ coupon }),
      setCartOpen: (cartOpen) => set({ cartOpen }),
      setLocOpen: (locOpen) => set({ locOpen }),
    }),
    { name: 'hd-dukaan-shop-v1', storage: createJSONStorage(() => localStorage), skipHydration: true, partialize: (s) => ({ userId: s.userId, cart: s.cart, wishlist: s.wishlist, recent: s.recent, pincode: s.pincode, area: s.area, coupon: s.coupon }) },
  ),
);
