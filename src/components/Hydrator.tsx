'use client';
import { useEffect } from 'react';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
export default function Hydrator() {
  useEffect(() => {
    Promise.all([useDB.persist.rehydrate(), useShop.persist.rehydrate()]).then(() => useShop.getState().setHydrated());
  }, []);
  return null;
}
