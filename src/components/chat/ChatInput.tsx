'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Mic, SendHorizontal } from 'lucide-react';
import { SUGGESTED_PROMPTS } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  /** Shows the suggested-prompt chips above the field. */
  showSuggestions?: boolean;
}

const MAX_HEIGHT = 160;

export default function ChatInput({ onSend, disabled, showSuggestions }: ChatInputProps) {
  const reduce = useReducedMotion();
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize: grow with the content, then scroll inside a fixed cap.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  }, [value]);

  const submit = (text?: string) => {
    const message = (text ?? value).trim();
    if (!message || disabled) return;
    onSend(message);
    setValue('');
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends; Shift+Enter makes a new line.
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="border-t border-ink/5 bg-[#FDFAF6]/92 backdrop-blur-md">
      {showSuggestions && (
        <div className="flex flex-wrap gap-2 px-4 pt-4 sm:px-6">
          {SUGGESTED_PROMPTS.map((prompt, i) => (
            <motion.button
              key={prompt}
              type="button"
              onClick={() => submit(prompt)}
              disabled={disabled}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 100, damping: 15, delay: i * 0.06 }}
              className="chip"
            >
              {prompt}
            </motion.button>
          ))}
        </div>
      )}

      <div className="px-4 py-4 sm:px-6">
        <div
          className="flex items-end gap-2 rounded-2xl border border-ink/10 bg-white p-2
                     shadow-sm transition-colors focus-within:border-soil/50 focus-within:ring-4 focus-within:ring-soil/10"
        >
          <button
            type="button"
            aria-label="Voice input (coming soon)"
            title="Voice input — coming soon"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-ink-muted transition-colors hover:bg-mist hover:text-savanna"
          >
            <Mic className="h-[18px] w-[18px]" />
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={disabled}
            placeholder="Ask about your crops, the weather, or market prices…"
            aria-label="Message YieldSense AI"
            className="thin-scrollbar max-h-40 flex-1 resize-none bg-transparent py-2.5 text-[15px]
                       leading-relaxed text-ink outline-none placeholder:text-ink-muted/60 disabled:opacity-60"
          />

          <motion.button
            type="button"
            onClick={() => submit()}
            disabled={disabled || value.trim().length === 0}
            aria-label="Send message"
            whileTap={reduce ? undefined : { scale: 0.92 }}
            className={cn(
              'group grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors',
              value.trim().length > 0 && !disabled
                ? 'bg-soil text-white hover:bg-soil-dark'
                : 'bg-mist text-ink-muted',
            )}
          >
            <SendHorizontal className="h-[18px] w-[18px] transition-transform group-enabled:group-hover:translate-x-0.5" />
          </motion.button>
        </div>

        <p className="mt-2 px-1 text-[11px] text-ink-muted">
          Enter to send · Shift + Enter for a new line
        </p>
      </div>
    </div>
  );
}
