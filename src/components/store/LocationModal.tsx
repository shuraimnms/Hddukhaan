'use client';
import { useState } from 'react';
import { MapPin, CheckCircle2, XCircle, Zap } from 'lucide-react';
import { toast } from 'sonner';
import Modal from '@/components/ui/Modal';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
import { findZone } from '@/lib/pricing';
export default function LocationModal() {
  const open = useShop((s) => s.locOpen);
  const setOpen = useShop((s) => s.setLocOpen);
  const setLocation = useShop((s) => s.setLocation);
  const zones = useDB((s) => s.zones);
  const stores = useDB((s) => s.stores);
  const [pin, setPin] = useState('');
  const [res, setRes] = useState<null | ReturnType<typeof findZone> | false>(null);
  const check = (p = pin) => {
    if (!/^\d{6}$/.test(p)) { toast.error('Enter a valid 6-digit pincode'); return; }
    const z = findZone(zones, p);
    setRes(z ?? false);
    if (z) { const st = stores.find((s) => s.id === z.storeId); setLocation(p, `${z.name}, ${st?.city ?? ''}`); toast.success(`Delivering to ${z.name}`); }
  };
  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Choose delivery location">
      <div className="p-5">
        <form onSubmit={(e) => { e.preventDefault(); check(); }} className="flex gap-2">
          <div className="relative flex-1"><MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" /><input inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} placeholder="Enter pincode" className="input pl-9" /></div>
          <button className="btn-primary">Check</button>
        </form>
        {res && (
          <div className="mt-4 flex items-start gap-3 rounded-xl bg-brand-50 p-3 text-sm"><CheckCircle2 className="mt-0.5 shrink-0 text-brand-600" size={18} />
            <div><div className="font-semibold text-brand-800">Yes! We deliver to {res.name}</div><div className="text-ink-2">Standard delivery in ~{res.etaMins} mins · Free above ₹{res.freeAbove} {res.expressAvailable && <span className="ml-1 inline-flex items-center gap-0.5 font-semibold text-amber-700"><Zap size={12} />Express available</span>}</div>
              <button onClick={() => setOpen(false)} className="btn-primary mt-3 py-2">Continue shopping</button></div>
          </div>
        )}
        {res === false && <div className="mt-4 flex items-start gap-3 rounded-xl bg-red-50 p-3 text-sm"><XCircle className="mt-0.5 shrink-0 text-red-600" size={18} /><div><div className="font-semibold text-red-800">Sorry, we don&apos;t deliver here yet</div><div className="text-ink-2">We are expanding fast. Try one of the serviceable areas below.</div></div></div>}
        <div className="mt-5 text-xs font-semibold uppercase tracking-wide text-ink-3">Serviceable areas (demo)</div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {zones.filter((z) => z.active).map((z) => (
            <button key={z.id} onClick={() => { setPin(z.pincodes[0]); check(z.pincodes[0]); }} className="rounded-xl border border-line p-3 text-left text-sm transition hover:border-brand-500">
              <div className="font-semibold">{z.name}</div><div className="text-xs text-ink-3">{stores.find((s) => s.id === z.storeId)?.city} · {z.pincodes.join(', ')}</div>
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
