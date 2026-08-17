'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, BarChart2 } from 'lucide-react';

import LeafAvatar from './LeafAvatar';
import InlineChart from './InlineChart';
import FarmerAvatar from '@/components/ui/FarmerAvatar';
import { useSwipe } from '@/hooks/useSwipe';
import type { ChatMessage } from '@/types/api';
import { cn, formatTime } from '@/lib/utils';

interface ChatBubbleProps {
  message: ChatMessage;
  farmerName?: string | null;
  /** Suppresses the avatar when the previous message had the same sender. */
  grouped?: boolean;
  failed?: boolean;
  onRetry?: () => void;
}

const spring = { type: 'spring' as const, stiffness: 100, damping: 15 };

export default function ChatBubble({
  message,
  farmerName,
  grouped = false,
  failed = false,
  onRetry,
}: ChatBubbleProps) {
  const reduce = useReducedMotion();
  const [showTime, setShowTime] = useState(false);
  const isFarmer = message.sender_type === 'farmer';
  const hasAttachment = Boolean(message.chart || message.chartUnavailable);

  // Touch has no hover, so a left swipe on the bubble reveals its timestamp.
  const swipeRef = useSwipe<HTMLDivElement>({
    onSwipeLeft: () => setShowTime(true),
    onSwipeRight: () => setShowTime(false),
    threshold: 40,
  });

  return (
    <motion.div
      ref={swipeRef}
      initial={reduce ? false : { opacity: 0, x: isFarmer ? 28 : -28, y: 6 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={spring}
      className={cn('flex w-full gap-2.5', isFarmer ? 'justify-end' : 'justify-start')}
      onMouseEnter={() => setShowTime(true)}
      onMouseLeave={() => setShowTime(false)}
    >
      {!isFarmer && (
        <div className="w-8 shrink-0 pt-1">{!grouped && <LeafAvatar size={32} />}</div>
      )}

      <div
        className={cn(
          'flex min-w-0 flex-col',
          isFarmer ? 'items-end' : 'items-start',
          // Charts and weather cards need room; plain text stays conversational.
          hasAttachment ? 'w-full max-w-[min(100%,42rem)]' : 'max-w-[min(85%,34rem)]',
        )}
      >
        <div
          className={cn(
            'w-full rounded-2xl px-4 py-3 text-[15px] leading-relaxed shadow-sm',
            isFarmer
              ? 'rounded-br-md bg-soil text-white'
              : 'rounded-bl-md border border-ink/5 bg-white text-ink',
            failed && 'ring-2 ring-soil/40',
          )}
        >
          {message.content && (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          )}

          {message.chart && <InlineChart payload={message.chart} />}
          {message.chartUnavailable && (
            <p className="mt-3 flex items-center gap-1.5 rounded-lg border border-ink/10 bg-ink/5 px-3 py-2 text-[12px] text-ink-muted">
              <BarChart2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Chart only available on live responses
            </p>
          )}
        </div>

        <div className="mt-1 flex items-center gap-2 px-1">
          {failed ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-soil hover:underline"
            >
              <AlertCircle className="h-3 w-3" aria-hidden="true" />
              Not sent — retry
            </button>
          ) : (
            <motion.time
              dateTime={message.created_at}
              initial={false}
              animate={{ opacity: showTime || message.pending ? 1 : 0 }}
              transition={{ duration: 0.18 }}
              className="text-[11px] text-ink-muted"
            >
              {message.pending ? 'Sending…' : formatTime(message.created_at)}
            </motion.time>
          )}
        </div>
      </div>

      {isFarmer && (
        <div className="w-8 shrink-0 pt-1">
          {!grouped && <FarmerAvatar name={farmerName} size="xs" />}
        </div>
      )}
    </motion.div>
  );
}
