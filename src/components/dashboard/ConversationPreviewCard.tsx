'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, MessageSquare } from 'lucide-react';
import type { Conversation } from '@/types/api';
import { relativeTime } from '@/lib/utils';

interface ConversationPreviewCardProps {
  conversation: Conversation;
  delay?: number;
}

export default function ConversationPreviewCard({
  conversation,
  delay = 0,
}: ConversationPreviewCardProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 15, delay }}
      whileHover={reduce ? undefined : { y: -4 }}
    >
      <Link
        href={`/chat/${conversation.external_id}`}
        className="card group flex h-full flex-col p-5 transition-colors hover:border-soil/25"
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 font-heading text-[15px] font-bold leading-snug text-ink">
            {conversation.title || 'Untitled conversation'}
          </h3>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-ink-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-soil"
            aria-hidden="true"
          />
        </div>

        <p className="mt-auto flex items-center gap-3 pt-4 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1 rounded-full bg-mist px-2 py-0.5 font-semibold text-savanna">
            <MessageSquare className="h-3 w-3" aria-hidden="true" />
            {conversation.message_count ?? 0}
          </span>
          <span>{relativeTime(conversation.updated_at || conversation.created_at)}</span>
        </p>
      </Link>
    </motion.div>
  );
}
