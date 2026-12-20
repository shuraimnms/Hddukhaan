'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import RequireAuth from '@/components/store/RequireAuth';
import AddressForm from '@/components/store/AddressForm';
import Modal from '@/components/ui/Modal';
import { Empty } from '@/components/ui/misc';
import { useMe } from '@/store/hooks';
import { useDB } from '@/store/db';
import type { Address } from '@/lib/types';
function Inner() {
  const me = useMe()!;
  const list = useDB((s) => s.addresses).filter((a) => a.userId === me.id);
  const [edit, setEdit] = useState<Address | null | 'new'>(null);
  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-extrabold">Saved addresses</h1><button onClick={() => setEdit('new')} className="btn-primary"><Plus size={16} />Add address</button></div>
      {!list.length ? <div className="card"><Empty img="/img/ui-pin.webp" title="No saved addresses" text="Add an address for faster checkout." /></div> : (
        <div className="grid gap-3 sm:grid-cols-2">{list.map((a) => (
          <div key={a.id} className="card p-4 text-sm">
            <div className="flex items-center justify-between"><div className="flex gap-2"><span className="badge bg-canvas text-ink ring-1 ring-line">{a.label}</span>{a.isDefault && <span className="badge bg-brand-50 text-brand-700">Default</span>}</div>
              <div className="flex gap-1"><button onClick={() => setEdit(a)} className="rounded-lg p-1.5 text-ink-3 hover:bg-canvas" aria-label="Edit"><Pencil size={15} /></button><button onClick={() => { useDB.getState().remove('addresses', a.id); toast('Address deleted'); }} className="rounded-lg p-1.5 text-ink-3 hover:bg-red-50 hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button></div></div>
            <div className="mt-2 font-semibold">{a.name} · {a.phone}</div><div className="text-ink-2">{a.line1}{a.line2 ? `, ${a.line2}` : ''}</div><div className="text-ink-2">{a.city}, {a.state} {a.pincode}</div>
            {!a.isDefault && <button onClick={() => { useDB.setState((s) => ({ addresses: s.addresses.map((x) => (x.userId === me.id ? { ...x, isDefault: x.id === a.id } : x)) })); toast.success('Default address updated'); }} className="mt-2 text-xs font-semibold text-brand-700">Set as default</button>}
          </div>))}</div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit === 'new' ? 'Add address' : 'Edit address'}><div className="p-5">{edit && <AddressForm userId={me.id} initial={edit === 'new' ? undefined : edit} onSaved={() => setEdit(null)} onCancel={() => setEdit(null)} />}</div></Modal>
    </div>
  );
}
export default function Page() { return <RequireAuth><Inner /></RequireAuth>; }
