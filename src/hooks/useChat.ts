'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from './useAuth';
import { useChatStore } from '@/store/chatStore';
import {
  archiveConversation as archiveRequest,
  createConversation,
  getConversation,
  listConversations,
  sendChatMessage,
  titleFromMessage,
} from '@/lib/chat';
import { apiErrorMessage } from '@/lib/api';
import type { ChatMessage, Conversation } from '@/types/api';

/**
 * Drives the chat surface: conversation list, message loading, and optimistic
 * sending with rollback when the request fails.
 */
export function useChat(initialConversationId?: string | null) {
  const { farmerId, sessionId } = useAuth();

  const conversations = useChatStore((s) => s.conversations);
  const activeId = useChatStore((s) => s.activeConversationId);
  const messagesByConversation = useChatStore((s) => s.messagesByConversation);
  const draftMessages = useChatStore((s) => s.draftMessages);
  const isSending = useChatStore((s) => s.isSending);
  const isLoadingConversation = useChatStore((s) => s.isLoadingConversation);
  const store = useChatStore;

  const [loadingList, setLoadingList] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedMessageId, setFailedMessageId] = useState<string | null>(null);
  const lastAttempt = useRef<string>('');

  const messages: ChatMessage[] = activeId
    ? messagesByConversation[activeId] ?? []
    : draftMessages;

  /* ------------------------------ conversations ----------------------------- */

  const refreshConversations = useCallback(async () => {
    if (!farmerId) return;
    try {
      const list = await listConversations(farmerId, 'active');
      // Newest first — the API does not guarantee an order.
      list.sort(
        (a, b) =>
          new Date(b.updated_at || b.created_at).getTime() -
          new Date(a.updated_at || a.created_at).getTime(),
      );
      store.getState().setConversations(list);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load your conversations.'));
    } finally {
      setLoadingList(false);
    }
  }, [farmerId, store]);

  useEffect(() => {
    if (!farmerId) return;
    setLoadingList(true);
    void refreshConversations();
  }, [farmerId, refreshConversations]);

  const openConversation = useCallback(
    async (externalId: string) => {
      const state = store.getState();
      state.setActiveConversation(externalId);
      setError(null);

      // Skip the fetch when we already hold this conversation's messages.
      if (state.messagesByConversation[externalId]) return;

      state.setLoadingConversation(true);
      try {
        const detail = await getConversation(externalId);
        const messages = (detail.messages ?? []).map((m) =>
          m.sender_type === 'ai' ? { ...m, chartUnavailable: true } : m,
        );
        state.setMessages(externalId, messages);
        state.upsertConversation(detail as Conversation);
      } catch (err) {
        setError(apiErrorMessage(err, 'Could not open that conversation.'));
        state.setMessages(externalId, []);
      } finally {
        state.setLoadingConversation(false);
      }
    },
    [store],
  );

  // Deep-link support for /chat/[conversationId].
  useEffect(() => {
    if (initialConversationId) void openConversation(initialConversationId);
  }, [initialConversationId, openConversation]);

  const startNewConversation = useCallback(async () => {
    setError(null);
    const state = store.getState();

    if (!sessionId) {
      // No session id yet: fall back to a local draft; the server assigns the
      // real conversation id when the first message lands.
      state.setActiveConversation(null);
      return null;
    }

    try {
      const id = await createConversation(sessionId);
      state.setMessages(id, []);
      state.setActiveConversation(id);
      return id;
    } catch {
      // The endpoint is optional for the flow — drafting still works.
      state.setActiveConversation(null);
      return null;
    }
  }, [sessionId, store]);

  const archive = useCallback(
    async (externalId: string) => {
      const state = store.getState();
      const snapshot = state.conversations;
      const conv = snapshot.find((c) => c.external_id === externalId);
      if (!conv) return;
      state.archiveConversation(externalId); // optimistic
      try {
        await archiveRequest(conv.id);
      } catch (err) {
        state.setConversations(snapshot); // roll back
        setError(apiErrorMessage(err, 'Could not archive that conversation.'));
      }
    },
    [store],
  );

  /* --------------------------------- sending -------------------------------- */

  const send = useCallback(
    async (text: string) => {
      const state = store.getState();
      if (!farmerId || !sessionId) {
        setError('Your session expired. Please log in again.');
        return;
      }

      lastAttempt.current = text;
      setError(null);
      setFailedMessageId(null);

      const conversationId = state.activeConversationId;
      const tempId = `temp-${Date.now()}`;
      const optimistic: ChatMessage = {
        id: tempId,
        conversation_id: conversationId ?? 'draft',
        farmer_id: farmerId,
        sender_type: 'farmer',
        content: text,
        created_at: new Date().toISOString(),
        pending: true,
      };

      state.appendMessage(conversationId, optimistic);
      state.setSending(true);

      try {
        const response = await sendChatMessage({
          session_id: sessionId,
          farmer_id: farmerId,
          message: text,
          conversation_id: conversationId ?? null,
        });

        const resolvedId = response.conversation_id ?? conversationId;
        const after = store.getState();

        // Confirm the farmer's message (drops the "Sending…" state).
        after.replaceMessage(conversationId, tempId, { ...optimistic, pending: false });

        // A brand-new conversation: move the draft under its real id.
        if (!conversationId && resolvedId) {
          after.adoptDraft(resolvedId);
          after.setActiveConversation(resolvedId);
        }

        const aiMessage: ChatMessage = {
          id: response.message_id ?? `ai-${Date.now()}`,
          conversation_id: resolvedId ?? 'draft',
          farmer_id: farmerId,
          sender_type: 'ai',
          content: response.message,
          created_at: new Date().toISOString(),
          chart: response.chart ?? null,
        };
        store.getState().appendMessage(resolvedId ?? null, aiMessage);

        // Keep the sidebar honest about titles and counts.
        if (resolvedId) {
          const existing = store.getState().conversations.find((c) => c.external_id === resolvedId);
          if (existing) {
            store.getState().upsertConversation({
              ...existing,
              message_count: (existing.message_count ?? 0) + 2,
              updated_at: new Date().toISOString(),
            });
          } else {
            void refreshConversations();
          }
        }
      } catch (err) {
        setError(apiErrorMessage(err, 'Your message did not go through.'));
        setFailedMessageId(tempId);
        store.getState().replaceMessage(conversationId, tempId, {
          ...optimistic,
          pending: false,
        });
      } finally {
        store.getState().setSending(false);
      }
    },
    [farmerId, sessionId, store, refreshConversations],
  );

  const retryLast = useCallback(() => {
    const state = store.getState();
    if (failedMessageId) {
      state.removeMessage(state.activeConversationId, failedMessageId);
      setFailedMessageId(null);
    }
    if (lastAttempt.current) void send(lastAttempt.current);
  }, [failedMessageId, send, store]);

  return {
    conversations,
    activeId,
    messages,
    isSending,
    isLoadingConversation,
    loadingList,
    error,
    failedMessageId,
    titleFromMessage,
    openConversation,
    startNewConversation,
    archive,
    send,
    retryLast,
    clearError: () => setError(null),
  };
}
