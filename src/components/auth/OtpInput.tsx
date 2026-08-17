'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  invalid?: boolean;
  /** Fires when the last box is filled. */
  onComplete?: (value: string) => void;
}

/** Six individual boxes with auto-advance, backspace-retreat and paste support. */
export default function OtpInput({
  value,
  onChange,
  length = 6,
  disabled,
  invalid,
  onComplete,
}: OtpInputProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const completedFor = useRef<string | null>(null);

  useEffect(() => {
    if (value.length === length && completedFor.current !== value) {
      completedFor.current = value;
      onComplete?.(value);
    }
    if (value.length < length) completedFor.current = null;
  }, [value, length, onComplete]);

  const setDigit = (index: number, digit: string) => {
    const chars = value.padEnd(length, ' ').split('');
    chars[index] = digit || ' ';
    onChange(chars.join('').replace(/\s+$/, '').replace(/\s/g, ''));
  };

  const handleChange = (index: number, raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) {
      setDigit(index, '');
      return;
    }
    // A paste into any box fills the rest of the row.
    if (digits.length > 1) {
      const next = (value.slice(0, index) + digits).slice(0, length);
      onChange(next);
      refs.current[Math.min(next.length, length - 1)]?.focus();
      return;
    }
    const chars = value.split('');
    chars[index] = digits;
    onChange(chars.join('').slice(0, length));
    if (index < length - 1) refs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !value[index] && index > 0) {
      e.preventDefault();
      const chars = value.split('');
      chars[index - 1] = '';
      onChange(chars.join('').replace(/\s/g, ''));
      refs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < length - 1) refs.current[index + 1]?.focus();
  };

  return (
    <div className="flex justify-center gap-2 sm:gap-3" role="group" aria-label="One-time passcode">
      {Array.from({ length }).map((_, i) => {
        const filled = Boolean(value[i]);
        return (
          <motion.input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            maxLength={length}
            disabled={disabled}
            aria-label={`Digit ${i + 1} of ${length}`}
            value={value[i] ?? ''}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onFocus={(e) => e.target.select()}
            animate={filled ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            transition={{ duration: 0.22 }}
            className={cn(
              'h-14 w-11 rounded-xl border-2 bg-white text-center font-mono text-2xl font-bold text-ink',
              'transition-colors focus:outline-none focus:ring-4 sm:h-16 sm:w-14',
              invalid
                ? 'border-soil focus:border-soil focus:ring-soil/20'
                : filled
                  ? 'border-savanna focus:border-savanna focus:ring-savanna/20'
                  : 'border-ink/12 focus:border-soil focus:ring-soil/15',
              disabled && 'opacity-60',
            )}
          />
        );
      })}
    </div>
  );
}
