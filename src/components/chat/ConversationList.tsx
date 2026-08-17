'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Archive, MessageSquare, Plus, Search } from 'lucide-react';
import type { Conversation } from '@/types/api';
import { cn, relativeTime } from '@/lib/utils';

interface ConversationListProps {
  conversations: Conversation[];
  activeId: string | null;
  loading?: boolean;
  onSelect: (externalId: string) => void;
  onNew: () => void;
  onArchive: (externalId: string) => void;
}

export default function ConversationList({
  conversations,
  activeId,
  loading,
  onSelect,
  onNew,
  onArchive,
}: ConversationListProps) {
  const reduce = useReducedMotion();
  const [query, setQuery] = useState('');
  const [sprouting, setSprouting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => (c.title ?? '').toLowerCase().includes(q));
  }, [conversations, query]);

  const handleNew = () => {
    // Brief sprouting flourish on the button before the conversation opens.
    setSprouting(true);
    setTimeout(() => setSprouting(false), 700);
    onNew();
  };

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-ink/5 p-3">
        <button
          type="button"
          onClick={handleNew}
          className="btn-secondary group w-full py-2.5 text-sm"
        >
          <motion.span
            className="grid h-5 w-5 place-items-center"
            animate={sprouting && !reduce ? { scale: [1, 1.5, 1], rotate: [0, 90, 0] } : {}}
            transition={{ duration: 0.65 }}
          >
            {sprouting ? <span aria-hidden="true">🌱</span> : <Plus className="h-4 w-4" aria-hidden="true" />}
          </motion.span>
          New conversation
        </button>

        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
            className="input py-2.5 pl-9 text-sm"
          />
        </div>
      </div>

      <div className="thin-scrollbar flex-1 overflow-y-auto p-2">
        {loading ? (
          <div className="space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-16 rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <span className="text-2xl" aria-hidden="true">
              🌾
            </span>
            <p className="mt-2 text-sm font-semibold text-ink">
              {query ? 'No matches' : 'No conversations yet'}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {query ? 'Try a different search.' : 'Start one and it will appear here.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            <AnimatePresence initial={false}>
              {filtered.map((c) => {
                const active = c.external_id === activeId;
                return (
                  <motion.li
                    key={c.external_id}
                    layout={!reduce}
                    initial={reduce ? false : { opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 26 }}
                    className="group relative"
                  >
                    <button
                      type="button"
                      onClick={() => onSelect(c.external_id)}
                      aria-current={active ? 'true' : undefined}
                      className={cn(
                        'w-full rounded-xl border-l-[3px] py-2.5 pl-3 pr-9 text-left transition-colors',
                        active
                          ? 'border-soil bg-mist/70'
                          : 'border-transparent hover:border-soil/30 hover:bg-mist/40',
                      )}
                    >
                      <p
                        className={cn(
                          'line-clamp-2 text-[13px] font-semibold leading-snug',
                          active ? 'text-ink' : 'text-ink/80',
                        )}
                      >
                        {c.title || 'Untitled conversation'}
                      </p>
                      <p className="mt-1 flex items-center gap-2 text-[11px] text-ink-muted">
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" aria-hidden="true" />
                          {c.message_count ?? 0}
                        </span>
                        <span>{relativeTime(c.updated_at || c.created_at)}</span>
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onArchive(c.external_id)}
                      aria-label={`Archive conversation: ${c.title || 'Untitled'}`}
                      /* Always reachable on touch; reveals on hover at pointer sizes. */
                      className="absolute right-1.5 top-2.5 grid h-7 w-7 place-items-center rounded-lg
                                 text-ink-muted transition-all hover:bg-soil/10 hover:text-soil
                                 focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}
