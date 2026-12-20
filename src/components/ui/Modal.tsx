'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect } from 'react';
export default function Modal({ open, onClose, children, title, wide = false, side = false }: { open: boolean; onClose: () => void; children: React.ReactNode; title?: string; wide?: boolean; side?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <div className={`fixed inset-0 z-[70] flex ${side ? 'justify-end' : 'items-end justify-center sm:items-center'} `}>
          <motion.div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog" aria-modal="true" aria-label={title}
            className={side ? 'relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl' : `relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl ${wide ? 'sm:max-w-4xl' : 'sm:max-w-lg'}`}
            initial={side ? { x: '100%' } : { y: 40, opacity: 0 }} animate={side ? { x: 0 } : { y: 0, opacity: 1 }} exit={side ? { x: '100%' } : { y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
          >
            {title && (
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white/95 px-5 py-4 backdrop-blur">
                <h3 className="text-lg font-bold">{title}</h3>
                <button onClick={onClose} className="rounded-full p-1.5 text-ink-3 hover:bg-black/5" aria-label="Close"><X size={20} /></button>
              </div>
            )}
            {!title && <button onClick={onClose} className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-1.5 text-ink-3 shadow hover:bg-white" aria-label="Close"><X size={20} /></button>}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
