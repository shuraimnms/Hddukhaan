'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { RotateCcw } from 'lucide-react';
import { Field, PageHead } from '@/components/admin/ui';
import Modal from '@/components/ui/Modal';
import { useDB } from '@/store/db';
import { useShop } from '@/store/shop';
export default function Settings() {
  const s = useDB((x) => x.settings);
  const [f, setF] = useState(s);
  const [reset, setReset] = useState(false);
  return (
    <div className="max-w-3xl">
      <PageHead title="Settings" sub="Store details and demo controls" />
      <div className="card space-y-4 p-5">
        <div className="grid gap-3 sm:grid-cols-2"><Field label="Store name"><input className="input" value={f.storeName} onChange={(e) => setF({ ...f, storeName: e.target.value })} /></Field><Field label="Handling fee ₹" hint="Added to every order"><input type="number" min={0} className="input" value={f.handlingFee} onChange={(e) => setF({ ...f, handlingFee: Number(e.target.value) })} /></Field></div>
        <div className="grid gap-3 sm:grid-cols-2"><Field label="Support phone"><input className="input" value={f.supportPhone} onChange={(e) => setF({ ...f, supportPhone: e.target.value })} /></Field><Field label="Support email"><input className="input" value={f.supportEmail} onChange={(e) => setF({ ...f, supportEmail: e.target.value })} /></Field></div>
        <button onClick={() => { if (f.handlingFee < 0) return toast.error('Fee cannot be negative'); useDB.getState().setSettings(f); toast.success('Settings saved'); }} className="btn-primary">Save settings</button>
      </div>
      <div className="card mt-4 p-5">
        <h2 className="font-bold">Payments & integrations</h2>
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">{[['Online payments', 'Demo mode (simulated). Ready for Razorpay or Cashfree.'], ['SMS / WhatsApp alerts', 'Not connected in demo'], ['Database & login', 'Browser demo data. Ready for Supabase.'], ['Delivery tracking', 'Status updates by store staff']].map(([k, v]) => <div key={k} className="rounded-2xl bg-canvas p-3"><div className="font-semibold">{k}</div><div className="text-xs text-ink-3">{v}</div></div>)}</div>
      </div>
      <div className="card mt-4 border-red-200 p-5">
        <h2 className="font-bold text-red-700">Reset demo data</h2>
        <p className="mt-1 text-sm text-ink-2">Restores the original catalogue, orders, customers and settings in this browser, and clears the cart. Use it before a client presentation.</p>
        <button onClick={() => setReset(true)} className="btn-danger mt-3"><RotateCcw size={16} />Reset demo data</button>
      </div>
      <Modal open={reset} onClose={() => setReset(false)} title="Reset all demo data?"><div className="space-y-3 p-5"><p className="text-sm text-ink-2">All changes made in this browser (orders, products, coupons, accounts) will be replaced with the original demo data.</p><div className="flex gap-2"><button onClick={() => setReset(false)} className="btn-outline flex-1">Cancel</button><button onClick={() => { useDB.getState().reset(); useShop.getState().clearCart(); useShop.getState().logout(); setF(useDB.getState().settings); setReset(false); toast.success('Demo data restored'); }} className="btn-danger flex-1">Reset now</button></div></div></Modal>
    </div>
  );
}
