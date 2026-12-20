import type { Banner, Coupon, Customer, DeliverySlot, DeliveryZone, Order, OrderStatus, Rider, Store, Address, ReturnRequest, Notice, Ticket, Settings } from './types';
import { SEED_PRODUCTS } from './catalog';
import { FLOW } from './format';

export const DEMO_CUSTOMER = { id: 'u_demo', name: 'Riya Kapoor', email: 'demo@hddukaan.in', phone: '9876543210', password: 'Demo@123' };

export const STORES: Store[] = [
  { id: 's1', name: 'HD Dukaan Flagship, Indiranagar', city: 'Bengaluru', address: '100 Feet Road, Indiranagar, Bengaluru 560038', phone: '080 4000 1000', manager: 'Karthik Rao', managerEmail: 'indiranagar@hddukaan.in', active: true, openTime: '06:00', closeTime: '23:00' },
  { id: 's2', name: 'HD Dukaan Mysuru', city: 'Mysuru', address: 'Sayyaji Rao Road, Mysuru 570001', phone: '0821 400 2000', manager: 'Meera Shetty', managerEmail: 'mysuru@hddukaan.in', active: true, openTime: '07:00', closeTime: '22:00' },
  { id: 's3', name: 'HD Dukaan Hindupur', city: 'Hindupur', address: 'MF Road, Hindupur 515201', phone: '08556 400 300', manager: 'Imran Basha', managerEmail: 'hindupur@hddukaan.in', active: true, openTime: '07:00', closeTime: '22:00' },
];

export const ZONES: DeliveryZone[] = [
  { id: 'z1', storeId: 's1', name: 'Indiranagar & Domlur', pincodes: ['560038', '560071', '560008'], baseFee: 25, freeAbove: 299, expressFee: 30, expressAvailable: true, etaMins: 20, active: true },
  { id: 'z2', storeId: 's1', name: 'Koramangala & HSR', pincodes: ['560034', '560095', '560102', '560047'], baseFee: 30, freeAbove: 399, expressFee: 40, expressAvailable: true, etaMins: 30, active: true },
  { id: 'z3', storeId: 's1', name: 'Jayanagar & JP Nagar', pincodes: ['560041', '560011', '560078', '560069'], baseFee: 35, freeAbove: 499, expressFee: 49, expressAvailable: true, etaMins: 40, active: true },
  { id: 'z4', storeId: 's1', name: 'Whitefield', pincodes: ['560066', '560048', '560037'], baseFee: 49, freeAbove: 599, expressFee: 0, expressAvailable: false, etaMins: 90, active: true },
  { id: 'z5', storeId: 's2', name: 'Mysuru City', pincodes: ['570001', '570002', '570004', '570009', '570017'], baseFee: 30, freeAbove: 399, expressFee: 35, expressAvailable: true, etaMins: 35, active: true },
  { id: 'z6', storeId: 's3', name: 'Hindupur Town', pincodes: ['515201', '515211', '515212'], baseFee: 20, freeAbove: 299, expressFee: 25, expressAvailable: true, etaMins: 30, active: true },
];

const S = (id: string, label: string, start: string, end: string, capacity = 40): DeliverySlot => ({ id, storeId: 's1', label, start, end, capacity, active: true });
export const SLOTS: DeliverySlot[] = [
  S('sl1', '7 AM - 9 AM', '07:00', '09:00'), S('sl2', '9 AM - 11 AM', '09:00', '11:00'), S('sl3', '11 AM - 1 PM', '11:00', '13:00'),
  S('sl4', '1 PM - 3 PM', '13:00', '15:00'), S('sl5', '4 PM - 6 PM', '16:00', '18:00'), S('sl6', '6 PM - 8 PM', '18:00', '20:00'), S('sl7', '8 PM - 10 PM', '20:00', '22:00', 30),
];

export const COUPONS: Coupon[] = [
  { id: 'cp1', code: 'WELCOME100', description: 'Flat ₹100 off on your first order above ₹499', type: 'flat', value: 100, minOrder: 499, active: true, expiresAt: '2027-12-31', uses: 214 },
  { id: 'cp2', code: 'FRESH20', description: '20% off up to ₹150 on orders above ₹299', type: 'percent', value: 20, minOrder: 299, maxDiscount: 150, active: true, expiresAt: '2027-06-30', uses: 532 },
  { id: 'cp3', code: 'FREEDEL', description: 'Free delivery on any order above ₹199', type: 'free_delivery', value: 0, minOrder: 199, active: true, expiresAt: '2027-12-31', uses: 1098 },
  { id: 'cp4', code: 'MEGA250', description: 'Flat ₹250 off on orders above ₹1,499', type: 'flat', value: 250, minOrder: 1499, active: true, expiresAt: '2027-03-31', uses: 87 },
  { id: 'cp5', code: 'DIWALI30', description: '30% off (expired festive offer)', type: 'percent', value: 30, minOrder: 999, maxDiscount: 300, active: false, expiresAt: '2026-11-15', uses: 640 },
];

export const BANNERS: Banner[] = [
  { id: 'b1', title: 'Farm-fresh groceries in 20 minutes', subtitle: 'Fruits, vegetables, dairy and 200+ daily essentials at the best prices in town.', cta: 'Shop fresh', href: '/c/fruits-vegetables', images: ['/img/p/alphonso-mangoes-1.webp', '/img/p/shimla-red-apples-1.webp', '/img/p/broccoli-1.webp'], theme: 'green', placement: 'hero', sort: 1, active: true },
  { id: 'b2', title: 'Mega Monthly Stock-up Sale', subtitle: 'Up to 35% off on rice, atta, dal, oils and ghee. Stock up and save big.', cta: 'Grab the deals', href: '/deals', images: ['/img/p/premium-basmati-rice-1.webp', '/img/p/pure-desi-cow-ghee-1.webp', '/img/p/toor-dal-1.webp'], theme: 'dark', placement: 'hero', sort: 2, active: true },
  { id: 'b3', title: 'Bake their day special', subtitle: 'Cakes, pastries and cupcakes baked fresh every morning. Celebrate with HD Dukaan.', cta: 'Order a cake', href: '/c/bakery-cakes', images: ['/img/p/chocolate-truffle-cake-1.webp', '/img/p/red-velvet-cupcakes-1.webp', '/img/p/glazed-donuts-1.webp'], theme: 'berry', placement: 'hero', sort: 3, active: true },
  { id: 'b4', title: 'Gadgets at their lowest prices', subtitle: 'Headphones, chargers, speakers and smart watches with brand warranty.', cta: 'Explore electronics', href: '/c/electronics-accessories', images: ['/img/p/wireless-headphones-1.webp', '/img/p/smart-watch-1.webp', '/img/p/bluetooth-speaker-1.webp'], theme: 'ocean', placement: 'hero', sort: 4, active: true },
  { id: 'b5', title: 'Use FRESH20', subtitle: '20% off up to ₹150 on orders above ₹299', cta: 'Shop now', href: '/deals', images: ['/img/p/fresh-strawberries-1.webp'], theme: 'sunset', placement: 'promo', sort: 1, active: true },
  { id: 'b6', title: 'Free delivery', subtitle: 'On orders above ₹299 in Indiranagar', cta: 'Start shopping', href: '/c/dairy-bread-eggs', images: ['/img/ui-scooter.webp'], theme: 'lime', placement: 'promo', sort: 2, active: true },
  { id: 'b7', title: 'Pet store is open', subtitle: 'Food, treats and care for your best friend', cta: 'Visit pet store', href: '/c/pet-supplies', images: ['/img/p/adult-dog-food-chicken-1.webp'], theme: 'ocean', placement: 'promo', sort: 3, active: true },
];

export const RIDERS: Rider[] = [
  { id: 'r1', storeId: 's1', name: 'Suresh Kumar', phone: '98450 11223', vehicle: 'KA 03 HX 4521 (EV scooter)', active: true },
  { id: 'r2', storeId: 's1', name: 'Mohammed Arif', phone: '99010 44556', vehicle: 'KA 01 JM 7788 (Bike)', active: true },
  { id: 'r3', storeId: 's1', name: 'Praveen Gowda', phone: '97400 77889', vehicle: 'KA 05 KL 9034 (EV scooter)', active: true },
  { id: 'r4', storeId: 's2', name: 'Ravi Naik', phone: '96320 33445', vehicle: 'KA 09 PQ 1122 (Bike)', active: true },
];

const NAMES = ['Aarav Mehta', 'Diya Reddy', 'Kabir Singh', 'Ananya Iyer', 'Vihaan Nair', 'Saanvi Joshi', 'Arjun Menon', 'Ishita Rao', 'Reyansh Gupta', 'Myra Pillai', 'Aditya Kulkarni', 'Kiara Desai', 'Rohan Hegde', 'Navya Shetty', 'Zoya Khan', 'Farhan Ali', 'Tanvi Bhat', 'Siddharth Jain', 'Pooja Naidu', 'Nikhil Varma', 'Sneha Patil', 'Yusuf Sheikh', 'Meghana Gowda', 'Harsh Agarwal'];

function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

export function buildSeed() {
  const r = rng(20261220);
  const now = Date.now();
  const customers: Customer[] = [
    { id: DEMO_CUSTOMER.id, name: DEMO_CUSTOMER.name, email: DEMO_CUSTOMER.email, phone: DEMO_CUSTOMER.phone, createdAt: new Date(now - 86400000 * 120).toISOString(), tier: 'Gold' },
    ...NAMES.map((n, i) => ({ id: 'u' + (i + 1), name: n, email: n.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com', phone: '9' + String(800000000 + Math.floor(r() * 199999999)), createdAt: new Date(now - 86400000 * (5 + Math.floor(r() * 200))).toISOString(), tier: (r() > 0.7 ? 'Gold' : r() > 0.4 ? 'Silver' : 'New') as Customer['tier'] })),
  ];
  const addresses: Address[] = [
    { id: 'a1', userId: DEMO_CUSTOMER.id, label: 'Home', name: DEMO_CUSTOMER.name, phone: DEMO_CUSTOMER.phone, line1: 'Flat 302, Green Glen Apartments', line2: '12th Main, HAL 2nd Stage', city: 'Bengaluru', state: 'Karnataka', pincode: '560038', isDefault: true },
    { id: 'a2', userId: DEMO_CUSTOMER.id, label: 'Office', name: DEMO_CUSTOMER.name, phone: DEMO_CUSTOMER.phone, line1: '4th Floor, Prestige Tech Park', line2: '80 Feet Road, Koramangala', city: 'Bengaluru', state: 'Karnataka', pincode: '560034' },
  ];
  const orders: Order[] = [];
  const areas = ZONES.filter((z) => z.storeId === 's1');
  for (let i = 0; i < 64; i++) {
    const c = i % 9 === 0 ? customers[0] : customers[1 + Math.floor(r() * (customers.length - 1))];
    const daysAgo = Math.floor(Math.pow(r(), 1.3) * 30);
    const created = new Date(now - daysAgo * 86400000 - Math.floor(r() * 12) * 3600000);
    const n = 2 + Math.floor(r() * 5);
    const items = Array.from({ length: n }, () => {
      const p = SEED_PRODUCTS[Math.floor(r() * SEED_PRODUCTS.length)];
      const v = p.variants[0];
      return { productId: p.id, variantId: v.id, name: p.name, variantLabel: v.label, image: p.images[0], price: v.price, mrp: v.mrp, qty: 1 + Math.floor(r() * 3), gst: p.gst };
    });
    const subtotal = items.reduce((a, x) => a + x.price * x.qty, 0);
    const mrpTotal = items.reduce((a, x) => a + x.mrp * x.qty, 0);
    const zone = areas[Math.floor(r() * areas.length)];
    const deliveryFee = subtotal >= zone.freeAbove ? 0 : zone.baseFee;
    const tax = Math.round(items.reduce((a, x) => a + (x.price * x.qty * x.gst) / (100 + x.gst), 0));
    let status: OrderStatus;
    if (daysAgo >= 2) status = r() < 0.08 ? 'cancelled' : 'delivered';
    else status = (['placed', 'confirmed', 'processing', 'packed', 'out_for_delivery', 'delivered'] as OrderStatus[])[Math.floor(r() * 6)];
    const cod = r() < 0.55;
    const idx = FLOW.indexOf(status as (typeof FLOW)[number]);
    const events = (status === 'cancelled' ? ['placed', 'cancelled'] : FLOW.slice(0, idx + 1)).map((s, k) => ({ status: s as OrderStatus, note: s === 'cancelled' ? 'Cancelled by customer' : 'Status updated by store', at: new Date(created.getTime() + k * 9 * 60000).toISOString(), by: k === 0 ? 'Customer' : 'Store admin' }));
    const total = subtotal + deliveryFee + 4;
    orders.push({
      id: 'o' + (1000 + i), orderNo: 'HD' + (24581 + i), userId: c.id, storeId: 's1', customerName: c.name, customerPhone: c.phone, customerEmail: c.email,
      items, subtotal, mrpTotal, discount: mrpTotal - subtotal, couponDiscount: 0, deliveryFee, handlingFee: 4, tax, total,
      paymentMethod: cod ? 'cod' : 'online_demo',
      paymentStatus: status === 'cancelled' ? (cod ? 'not_charged' : 'refunded') : cod ? (status === 'delivered' ? 'cod_collected' : 'cod_pending') : 'demo_simulated',
      deliveryType: r() < 0.35 ? 'express' : 'standard', slotLabel: SLOTS[Math.floor(r() * SLOTS.length)].label, deliveryDate: created.toISOString().slice(0, 10),
      address: { label: 'Home', name: c.name, phone: c.phone, line1: `${100 + Math.floor(r() * 800)}, ${['Lake View Residency', 'Sunrise Apartments', 'Palm Grove', 'Orchid Enclave', 'Maple Heights'][Math.floor(r() * 5)]}`, line2: zone.name, city: 'Bengaluru', state: 'Karnataka', pincode: zone.pincodes[0] },
      status, riderId: idx >= 4 ? RIDERS[Math.floor(r() * 3)].id : undefined, createdAt: created.toISOString(), events, zoneId: zone.id,
    });
  }
  orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const demoDelivered = orders.find((o) => o.userId === DEMO_CUSTOMER.id && o.status === 'delivered');
  const returns: ReturnRequest[] = [
    { id: 'rt1', orderNo: orders.find((o) => o.status === 'delivered' && o.userId !== DEMO_CUSTOMER.id)!.orderNo, userId: 'u3', reason: 'Damaged item', details: 'Packet of chips arrived torn.', status: 'requested', amount: 45, createdAt: new Date(now - 86400000).toISOString() },
    { id: 'rt2', orderNo: orders.filter((o) => o.status === 'delivered')[5].orderNo, userId: 'u7', reason: 'Wrong item delivered', details: 'Received green apples instead of red.', status: 'refunded', amount: 155, createdAt: new Date(now - 86400000 * 6).toISOString() },
  ];
  const notices: Notice[] = [
    { id: 'n1', userId: DEMO_CUSTOMER.id, title: 'Welcome to HD Dukaan', body: 'Use WELCOME100 to get ₹100 off on orders above ₹499.', href: '/deals', read: false, at: new Date(now - 3600000 * 5).toISOString() },
    ...(demoDelivered ? [{ id: 'n2', userId: DEMO_CUSTOMER.id, title: `Order ${demoDelivered.orderNo} delivered`, body: 'Hope you enjoyed it. Rate your items to help other shoppers.', href: `/account/orders/${demoDelivered.orderNo}`, read: true, at: demoDelivered.createdAt }] : []),
    { id: 'n3', userId: DEMO_CUSTOMER.id, title: 'Weekend Fresh Fest', body: 'Up to 40% off on fruits and vegetables this weekend.', href: '/c/fruits-vegetables', read: false, at: new Date(now - 86400000 * 2).toISOString() },
  ];
  const tickets: Ticket[] = [
    { id: 't1', userId: 'u5', orderNo: orders[3].orderNo, subject: 'Delivery was late', message: 'My order arrived 20 minutes after the slot.', status: 'open', at: new Date(now - 7200000).toISOString() },
  ];
  const settings: Settings = { storeName: 'HD Dukaan', supportPhone: '1800 200 4000', supportEmail: 'care@hddukaan.in', handlingFee: 4, currentStoreId: 's1' };
  return { customers, addresses, orders, returns, notices, tickets, settings };
}
