'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
  /** Emoji or short glyph rendered before the label. */
  icon?: string;
  /** Rendered as a divider caption above the option. */
  group?: string;
}

interface SearchableSelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  id?: string;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

/**
 * Accessible combobox with type-ahead filtering. Built by hand rather than
 * pulled from a library — one dependency fewer on a 2G connection.
 */
export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = 'Select…',
  searchPlaceholder = 'Search…',
  id,
  invalid,
  disabled,
  className,
  'aria-label': ariaLabel,
}: SearchableSelectProps) {
  const reactId = useId();
  const listId = `${id ?? reactId}-listbox`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return undefined;
    setHighlight(0);
    const timer = setTimeout(() => searchRef.current?.focus(), 30);
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  const commit = (v: string) => {
    onChange(v);
    setOpen(false);
    setQuery('');
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) setOpen(true);
      else setHighlight((h) => Math.min(filtered.length - 1, h + 1));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    }
    if (e.key === 'Enter' && open && filtered[highlight]) {
      e.preventDefault();
      commit(filtered[highlight].value);
    }
  };

  return (
    <div ref={rootRef} className={cn('relative', className)} onKeyDown={onKeyDown}>
      <button
        type="button"
        id={id}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        className={cn(
          'input flex items-center justify-between gap-2 text-left',
          invalid && 'border-soil focus:border-soil focus:ring-soil/25',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <span className={cn('flex items-center gap-2 truncate', !selected && 'text-ink-muted/60')}>
          {selected?.icon && <span aria-hidden="true">{selected.icon}</span>}
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={cn('h-4 w-4 shrink-0 text-ink-muted transition-transform', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="absolute z-50 mt-1.5 w-full overflow-hidden rounded-xl border border-ink/10 bg-white shadow-lift"
          >
            <div className="flex items-center gap-2 border-b border-ink/5 px-3 py-2">
              <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full bg-transparent py-1 text-sm outline-none placeholder:text-ink-muted/60"
              />
            </div>

            <ul
              id={listId}
              role="listbox"
              className="thin-scrollbar max-h-56 overflow-y-auto p-1"
            >
              {filtered.length === 0 && (
                <li className="px-3 py-4 text-center text-sm text-ink-muted">No matches</li>
              )}
              {filtered.map((option, i) => {
                const showGroup = option.group && filtered[i - 1]?.group !== option.group;
                return (
                  <li key={option.value}>
                    {showGroup && (
                      <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-widest text-ink-muted/60">
                        {option.group}
                      </p>
                    )}
                    <button
                      type="button"
                      role="option"
                      aria-selected={option.value === value}
                      onMouseEnter={() => setHighlight(i)}
                      onClick={() => commit(option.value)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                        i === highlight ? 'bg-mist' : 'hover:bg-mist/60',
                        option.value === value && 'font-semibold text-savanna',
                      )}
                    >
                      <span className="flex items-center gap-2 truncate">
                        {option.icon && <span aria-hidden="true">{option.icon}</span>}
                        {option.label}
                      </span>
                      {option.value === value && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
