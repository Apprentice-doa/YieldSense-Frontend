'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Text the user must type before the confirm button unlocks. */
  requireTyping?: string;
  typedValue?: string;
  onTypedChange?: (value: string) => void;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  requireTyping,
  typedValue = '',
  onTypedChange,
  busy,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    // Focus the safe action first — destructive dialogs should not default to yes.
    const timer = setTimeout(() => cancelRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onCancel]);

  const locked = Boolean(requireTyping) && typedValue.trim() !== requireTyping;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            aria-hidden="true"
          />
          <div className="fixed inset-0 z-50 grid place-items-center p-4">
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="confirm-title"
              aria-describedby="confirm-body"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
              className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-lift"
            >
              <div className="p-6">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-soil/10 text-soil">
                  <AlertTriangle className="h-6 w-6" aria-hidden="true" />
                </div>

                <h2 id="confirm-title" className="mt-4 font-heading text-xl font-bold text-ink">
                  {title}
                </h2>
                <p id="confirm-body" className="mt-2 text-[15px] leading-relaxed text-ink/65">
                  {body}
                </p>

                {requireTyping && (
                  <div className="mt-4">
                    <label className="label" htmlFor="confirm-typed">
                      Type <span className="font-mono text-soil">{requireTyping}</span> to confirm
                    </label>
                    <input
                      id="confirm-typed"
                      value={typedValue}
                      onChange={(e) => onTypedChange?.(e.target.value)}
                      className="input"
                      autoComplete="off"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-ink/5 bg-mist/40 px-6 py-4">
                <button ref={cancelRef} type="button" onClick={onCancel} className="btn-ghost">
                  {cancelLabel}
                </button>
                <button
                  type="button"
                  onClick={onConfirm}
                  disabled={locked || busy}
                  className="btn bg-soil text-white hover:bg-soil-dark disabled:opacity-50"
                >
                  {busy ? 'Working…' : confirmLabel}
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
