export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const inr2 = (n: number) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const pct = (mrp: number, price: number) => (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
export const fmtDate = (d: string | number | Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(d).toLocaleDateString('en-IN', opts);
export const fmtDateTime = (d: string | number | Date) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const uid = (p = '') => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export const statusLabel: Record<string, string> = {
  placed: 'Order placed', confirmed: 'Confirmed', processing: 'Processing', packed: 'Packed', out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled',
  return_requested: 'Return requested', refund_processing: 'Refund processing', refunded: 'Refunded', payment: 'Payment',
};
export const payLabel: Record<string, string> = {
  cod_pending: 'Cash on Delivery (to collect)', cod_collected: 'Cash collected', demo_simulated: 'Demo payment (simulated, no money charged)',
  awaiting_demo_payment: 'Awaiting demo payment', refund_processing: 'Refund processing (demo)', refunded: 'Refunded (demo)', not_charged: 'Not charged',
};
export const FLOW = ['placed', 'confirmed', 'processing', 'packed', 'out_for_delivery', 'delivered'] as const;
export async function sha256(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
}
export const localISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const statusTone = (s: string) => s === 'delivered' ? 'bg-brand-50 text-brand-700' : s === 'cancelled' ? 'bg-red-50 text-red-700' : s === 'out_for_delivery' ? 'bg-amber-50 text-amber-800' : s === 'placed' ? 'bg-violet-50 text-violet-700' : 'bg-blue-50 text-blue-700';
export const FAQS: [string, string][] = [
  ['How fast is delivery?', 'Express delivery reaches you in 20-40 minutes in serviceable areas. Standard delivery comes in the slot you choose.'],
  ['What are the delivery charges?', 'Delivery is free above the minimum order for your area (₹299 in Indiranagar). Otherwise a small fee applies, shown at checkout.'],
  ['Can I cancel my order?', 'Yes. You can cancel any order before it is packed, from My orders.'],
  ['How do returns work?', 'Open a delivered order, tap Return / refund, choose items and a reason. The store reviews it within 24 hours.'],
  ['Is online payment real in this demo?', 'No. This is a client demo by Nextrova Labs. Online payment is simulated and no money is charged. Cash on Delivery is also available.'],
  ['Which areas do you deliver to?', 'In this demo: Indiranagar, Koramangala, HSR, Jayanagar and Whitefield in Bengaluru, Mysuru city and Hindupur town.'],
];
