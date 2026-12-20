# HD Dukaan

**Everything You Need. One Store.** An all-in-one supermarket e-commerce demo, designed and developed by **NEXTROVA LABS**.

This is a client demo. All payments are simulated and no real money moves. Store data (products, orders, customers) lives in the browser's localStorage, seeded with realistic demo data, so every visitor gets their own copy.

## What's inside

**Storefront**
- 24 categories and 215 products with variants (pack sizes), MRP, offer price, stock and ratings
- Homepage: hero banners, category grid, deals with countdown, best sellers, new arrivals, brands, recently viewed
- Category listing with filters (price, brand, rating, discount, in stock) and sorting, search with autocomplete
- Product page with gallery, variants, quick view, wishlist and related items
- Cart drawer and cart page, coupons (WELCOME100, FRESH20, FREEDEL, MEGA250), delivery charge by pincode zone
- Checkout with address book, delivery slots, express delivery, Cash on Delivery and a clearly labelled demo online payment (success, failure, switch to COD)

**Customer account**
- Profile, addresses, orders with live tracker, cancel, reorder, returns and refunds, wishlist, notifications, support tickets

**Admin panel** (`/admin`)
- Dashboard with revenue and order charts
- Orders with status flow placed → confirmed → processing → packed → out for delivery → delivered, plus cancel and refund
- Products (create, edit, image upload, prices, discounts, featured), categories, per-store inventory
- Customers, coupons, delivery zones, pincodes, slots, riders and assignment
- Homepage banners and featured products, returns and tickets, reports with CSV export
- Multi-store setup (Bengaluru, Mysuru, Hindupur) with a store switcher
- Settings and "reset demo data"

## Demo logins

- **Customer:** use the "Demo login" button on the login page, or `demo@hddukaan.in` / `Demo@123`
- **Admin:** set `ADMIN_EMAIL` and `ADMIN_PASSWORD` as environment variables (see `.env.example`). Admin credentials are checked on the server and never shipped to the browser.

## Run locally

```bash
npm install
cp .env.example .env.local   # then set your own admin password and secret
npm run dev                  # http://localhost:3000
```

Production build:

```bash
npm run build && npm start
```

## Deploy on Vercel

1. Import this repository in Vercel (framework: Next.js, no extra settings).
2. Add `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` in Project Settings → Environment Variables.
3. Deploy.

## Static single-file build (optional)

`vite.spa.config.ts` builds the same app as a static, hash-routed site in `dist-artifact/` (used for the shareable preview). In that build the admin check runs in the browser against a SHA-256 hash passed at build time:

```bash
ADMIN_HASH=$(printf '%s' 'admin@hddukaan.in:YOUR_PASSWORD' | sha256sum | cut -d' ' -f1) npx vite build -c vite.spa.config.ts
```

Use the Next.js build for anything real.

## Tech stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Zustand, Recharts, Framer Motion, Sonner, Lucide icons.

## Images and credits

Product and category artwork is composed from [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) 3D assets (MIT License) with `scripts/gen_catalog.py`. All brand names in the catalog are invented for the demo. Real product photos can be uploaded from the admin panel.

---

Designed & Developed by **NEXTROVA LABS** · [nextrovalabs.in](https://nextrovalabs.in)
