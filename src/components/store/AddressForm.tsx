'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import type { Address } from '@/lib/types';
import { useDB } from '@/store/db';
import { findZone } from '@/lib/pricing';
import { uid } from '@/lib/format';
export default function AddressForm({ userId, initial, onSaved, onCancel }: { userId: string; initial?: Address; onSaved: (a: Address) => void; onCancel?: () => void }) {
  const zones = useDB((s) => s.zones);
  const [a, setA] = useState<Omit<Address, 'id' | 'userId'>>(initial ?? { label: 'Home', name: '', phone: '', line1: '', line2: '', city: 'Bengaluru', state: 'Karnataka', pincode: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const zone = a.pincode.length === 6 ? findZone(zones, a.pincode) : undefined;
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (a.name.trim().length < 2) er.name = 'Required';
    if (!/^[6-9]\d{9}$/.test(a.phone)) er.phone = 'Enter a valid 10-digit mobile';
    if (a.line1.trim().length < 4) er.line1 = 'Enter house / flat and building';
    if (!a.city.trim()) er.city = 'Required';
    if (!/^\d{6}$/.test(a.pincode)) er.pincode = 'Enter a 6-digit pincode';
    setErr(er); if (Object.keys(er).length) return;
    const addr: Address = { ...a, id: initial?.id ?? uid('a'), userId };
    const all = useDB.getState().addresses.filter((x) => x.userId === userId);
    if (!all.length || addr.isDefault) useDB.setState((s) => ({ addresses: s.addresses.map((x) => (x.userId === userId ? { ...x, isDefault: false } : x)) }));
    if (!all.length) addr.isDefault = true;
    useDB.getState().upsert('addresses', addr);
    toast.success(initial ? 'Address updated' : 'Address saved');
    onSaved(addr);
  };
  const inp = (k: keyof typeof a, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div><label className="label">{label}</label><input value={String(a[k] ?? '')} onChange={(e) => setA({ ...a, [k]: k === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 10) : k === 'pincode' ? e.target.value.replace(/\D/g, '').slice(0, 6) : e.target.value })} className={`input ${err[k] ? 'border-red-400' : ''}`} {...props} />{err[k] && <p className="mt-1 text-xs text-red-600">{err[k]}</p>}</div>
  );
  return (
    <form onSubmit={save} className="space-y-3" noValidate>
      <div className="flex gap-2">{['Home', 'Work', 'Other'].map((l) => <button type="button" key={l} onClick={() => setA({ ...a, label: l })} className={`chip ${a.label === l ? 'chip-active' : ''}`}>{l}</button>)}</div>
      <div className="grid gap-3 sm:grid-cols-2">{inp('name', 'Full name')}{inp('phone', 'Mobile number', { inputMode: 'numeric' })}</div>
      {inp('line1', 'House / flat, building')}
      {inp('line2', 'Street, area, landmark (optional)')}
      <div className="grid grid-cols-3 gap-3">{inp('pincode', 'Pincode', { inputMode: 'numeric' })}{inp('city', 'City')}{inp('state', 'State')}</div>
      {a.pincode.length === 6 && <p className={`text-xs font-medium ${zone ? 'text-brand-700' : 'text-red-600'}`}>{zone ? `✓ We deliver here (${zone.name})` : 'We do not deliver to this pincode yet. Try 560038, 560034, 570001 or 515201.'}</p>}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={!!a.isDefault} onChange={(e) => setA({ ...a, isDefault: e.target.checked })} />Make this my default address</label>
      <div className="flex gap-2 pt-1">{onCancel && <button type="button" onClick={onCancel} className="btn-outline flex-1">Cancel</button>}<button className="btn-primary flex-1">Save address</button></div>
    </form>
  );
}
