import data from '@/data/catalog.json';
import type { Product, Category, Brand } from './types';
export const SEED_PRODUCTS = data.products as Product[];
export const SEED_CATEGORIES = data.categories as Category[];
export const BRANDS = data.brands as Brand[];
export const minPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));
export const firstVariant = (p: Product) => p.variants.find((v) => v.stock > 0) ?? p.variants[0];
export const totalStock = (p: Product) => p.variants.reduce((a, v) => a + v.stock, 0);
export function searchProducts(list: Product[], q: string, cats: Category[]) {
  const s = q.trim().toLowerCase();
  if (!s) return list;
  const words = s.split(/\s+/);
  return list
    .map((p) => {
      const cat = cats.find((c) => c.id === p.categoryId)?.name.toLowerCase() ?? '';
      const hay = `${p.name} ${p.brand} ${cat} ${p.tags.join(' ')}`.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (p.name.toLowerCase().startsWith(w)) score += 6;
        if (p.name.toLowerCase().includes(w)) score += 4;
        else if (hay.includes(w)) score += 2;
        else return { p, score: 0 };
      }
      return { p, score: score + p.popularity / 10000 };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}
export const stockAt = (v: { stock: number; storeStock?: Record<string, number> }, storeId = 's1') => (storeId === 's1' ? v.stock : v.storeStock?.[storeId] ?? Math.round(v.stock * 0.6));
