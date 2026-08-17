'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertProps {
  tone?: 'error' | 'success' | 'info';
  message?: string | null;
  className?: string;
}

const TONES = {
  error: { cls: 'border-soil/30 bg-soil/8 text-soil-dark', Icon: AlertTriangle },
  success: { cls: 'border-savanna/30 bg-savanna/8 text-savanna-dark', Icon: CheckCircle2 },
  info: { cls: 'border-rain/30 bg-rain/8 text-rain-dark', Icon: Info },
};

export default function Alert({ tone = 'error', message, className }: AlertProps) {
  const { cls, Icon } = TONES[tone];

  return (
    <AnimatePresence mode="wait">
      {message ? (
        <motion.div
          key={message}
          role={tone === 'error' ? 'alert' : 'status'}
          initial={{ opacity: 0, y: -6, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: -6, height: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 22 }}
          className="overflow-hidden"
        >
          <div
            className={cn(
              'flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium',
              cls,
              className,
            )}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{message}</span>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
