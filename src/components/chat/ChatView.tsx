'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Menu, MessagesSquare, Pencil, Sparkles, X } from 'lucide-react';

import ConversationList from './ConversationList';
import ChatBubble from './ChatBubble';
import ChatInput from './ChatInput';
import TypingIndicator from './TypingIndicator';
import ContextPanel from './ContextPanel';
import LeafAvatar from './LeafAvatar';
import WeatherBadge from '@/components/weather/WeatherBadge';
import Alert from '@/components/ui/Alert';
import LoadingHarvest from '@/components/ui/LoadingHarvest';
import CropGrowthAnimation from '@/components/crops/CropGrowthAnimation';

import { useChat } from '@/hooks/useChat';
import { useSwipe } from '@/hooks/useSwipe';
import { useAuth } from '@/hooks/useAuth';
import { useWeatherState } from '@/hooks/useWeatherState';
import { useMobileNav } from '@/components/layout/mobileNavContext';
import { conditionFromText } from '@/lib/weather';
import { cn } from '@/lib/utils';

interface ChatViewProps {
  conversationId?: string;
}

export default function ChatView({ conversationId }: ChatViewProps) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { farmer } = useAuth();
  const { openMobileNav } = useMobileNav();
  const { condition, advisory } = useWeatherState();

  const {
    conversations,
    activeId,
    messages,
    isSending,
    isLoadingConversation,
    loadingList,
    error,
    failedMessageId,
    openConversation,
    startNewConversation,
    archive,
    send,
    retryLast,
  } = useChat(conversationId);

  const [listOpen, setListOpen] = useState(false);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  /** Locally renamed titles, keyed by conversation id (the API has no rename route). */
  const [titleOverrides, setTitleOverrides] = useState<Record<string, string>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  // Mobile: swipe right anywhere in the thread to reveal the conversation list.
  const swipeRef = useSwipe<HTMLDivElement>({
    onSwipeRight: () => setListOpen(true),
    onSwipeLeft: () => setListOpen(false),
  });

  const activeConversation = useMemo(
    () => conversations.find((c) => c.external_id === activeId) ?? null,
    [conversations, activeId],
  );

  // The header weather badge reflects the AI's most recent get_weather call.
  const lastWeather = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].weather) return messages[i].weather;
    }
    return null;
  }, [messages]);

  // Keep the newest message in view as the thread grows.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [messages.length, isSending, reduce]);

  const title =
    (activeId ? titleOverrides[activeId] : undefined) ??
    activeConversation?.title ??
    'New conversation';
  const isEmpty = messages.length === 0;

  const commitTitle = () => {
    const next = titleDraft.trim();
    if (activeId && next) setTitleOverrides((prev) => ({ ...prev, [activeId]: next }));
    setEditingTitle(false);
  };

  const handleSelect = (id: string) => {
    setListOpen(false);
    void openConversation(id);
    router.replace(`/chat/${id}`, { scroll: false });
  };

  const handleNew = async () => {
    setListOpen(false);
    const id = await startNewConversation();
    router.replace(id ? `/chat/${id}` : '/chat', { scroll: false });
  };

  const handleArchive = async (id: string) => {
    await archive(id);
    if (id === activeId) router.replace('/chat', { scroll: false });
  };

  return (
    <div className="flex h-[100svh] flex-col lg:h-screen">
      {/* Header */}
      <header className="z-20 flex shrink-0 items-center gap-2 border-b border-ink/5 bg-[#FDFAF6]/92 px-3 py-3 backdrop-blur-md sm:px-4">
        <button
          type="button"
          onClick={openMobileNav}
          aria-label="Open menu"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-ink transition-colors hover:bg-ink/5 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => setListOpen(true)}
          aria-label="Show conversations"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-ink transition-colors hover:bg-ink/5 md:hidden"
        >
          <MessagesSquare className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          {editingTitle ? (
            <div className="flex items-center gap-1.5">
              <input
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                autoFocus
                aria-label="Conversation title"
                className="input py-1.5 text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitTitle();
                  if (e.key === 'Escape') setEditingTitle(false);
                }}
              />
              <button
                type="button"
                onClick={commitTitle}
                aria-label="Save title"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-savanna hover:bg-savanna/10"
              >
                <Check className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setTitleDraft(title);
                setEditingTitle(true);
              }}
              className="group flex min-w-0 items-center gap-1.5 rounded-lg text-left"
              title="Rename conversation"
            >
              <span className="truncate font-heading text-base font-bold text-ink">{title}</span>
              <Pencil
                className="h-3.5 w-3.5 shrink-0 text-ink-muted opacity-0 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </button>
          )}
          <p className="flex items-center gap-1 text-[11px] text-ink-muted">
            <motion.span
              animate={reduce ? undefined : { opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex items-center gap-1"
            >
              <Sparkles className="h-3 w-3 text-harvest" aria-hidden="true" />
              Powered by YieldSense AI
            </motion.span>
          </p>
        </div>

        <div className="hidden sm:block">
          <WeatherBadge
            condition={lastWeather ? conditionFromText(lastWeather.condition) : condition}
            label={lastWeather?.condition ? String(lastWeather.condition) : advisory}
            size="sm"
          />
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Column 1 — conversations (desktop). */}
        <div className="hidden w-[264px] shrink-0 border-r border-ink/5 md:block">
          <ConversationList
            conversations={conversations}
            activeId={activeId}
            loading={loadingList}
            onSelect={handleSelect}
            onNew={handleNew}
            onArchive={handleArchive}
          />
        </div>

        {/* Column 2 — the thread. */}
        <div ref={swipeRef} className="flex min-w-0 flex-1 flex-col">
          <div ref={scrollRef} className="thin-scrollbar flex-1 overflow-y-auto px-3 py-5 sm:px-6">
            {isLoadingConversation ? (
              <LoadingHarvest message="Opening conversation…" />
            ) : isEmpty ? (
              <EmptyThread name={farmer?.name?.split(' ')[0]} />
            ) : (
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
                <AnimatePresence initial={false}>
                  {messages.map((message, i) => (
                    <ChatBubble
                      key={message.id}
                      message={message}
                      farmerName={farmer?.name}
                      grouped={messages[i - 1]?.sender_type === message.sender_type}
                      failed={String(message.id) === failedMessageId}
                      onRetry={retryLast}
                    />
                  ))}
                </AnimatePresence>

                {isSending && (
                  <div className="flex gap-2.5">
                    <div className="w-8 shrink-0 pt-1">
                      <LeafAvatar size={32} />
                    </div>
                    <TypingIndicator />
                  </div>
                )}
              </div>
            )}
          </div>

          {error && (
            <div className="px-4 pb-2 sm:px-6">
              <Alert tone="error" message={error} />
            </div>
          )}

          <ChatInput onSend={send} disabled={isSending} showSuggestions={isEmpty && !isLoadingConversation} />
        </div>

        {/* Column 3 — farm context. */}
        <div
          className={cn(
            'hidden shrink-0 xl:block',
            panelCollapsed ? 'w-14' : 'w-[300px]',
          )}
        >
          <ContextPanel collapsed={panelCollapsed} onToggle={() => setPanelCollapsed((v) => !v)} />
        </div>
      </div>

      {/* Mobile conversation sheet. */}
      <AnimatePresence>
        {listOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-ink/45 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setListOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              className="fixed inset-x-0 bottom-0 z-50 h-[76svh] overflow-hidden rounded-t-3xl md:hidden"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              role="dialog"
              aria-label="Conversations"
            >
              <div className="flex h-full flex-col bg-white">
                <div className="flex items-center justify-between border-b border-ink/5 px-4 py-3">
                  <h2 className="font-heading text-sm font-bold text-ink">Conversations</h2>
                  <button
                    type="button"
                    onClick={() => setListOpen(false)}
                    aria-label="Close conversations"
                    className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted hover:bg-mist"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="min-h-0 flex-1">
                  <ConversationList
                    conversations={conversations}
                    activeId={activeId}
                    loading={loadingList}
                    onSelect={handleSelect}
                    onNew={handleNew}
                    onArchive={handleArchive}
                  />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The opening screen of a fresh conversation. */
function EmptyThread({ name }: { name?: string }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 15 }}
      className="mx-auto flex h-full max-w-md flex-col items-center justify-center text-center"
    >
      <CropGrowthAnimation size="md" cropType="sorghum" yieldScore={0.8} loop cycleDuration={10} />
      <h2 className="mt-3 font-heading text-2xl font-extrabold text-ink">
        {name ? `Karibu, ${name}` : 'Ask your advisor'}
      </h2>
      <p className="mt-2 text-[15px] leading-relaxed text-ink/65">
        Your advisor already knows your farm size, region and crop calendar. Ask about planting
        windows, drought risk, or what your yield is likely to be this season.
      </p>
    </motion.div>
  );
}
