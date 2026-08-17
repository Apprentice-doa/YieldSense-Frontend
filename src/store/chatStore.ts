import { create } from 'zustand';
import type { ChatMessage, Conversation } from '@/types/api';

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messagesByConversation: Record<string, ChatMessage[]>;
  /** Messages for a conversation the server has not assigned an id to yet. */
  draftMessages: ChatMessage[];
  isSending: boolean;
  isLoadingConversation: boolean;
  search: string;

  setConversations: (conversations: Conversation[]) => void;
  upsertConversation: (conversation: Conversation) => void;
  setActiveConversation: (id: string | null) => void;
  setMessages: (conversationId: string, messages: ChatMessage[]) => void;
  appendMessage: (conversationId: string | null, message: ChatMessage) => void;
  replaceMessage: (conversationId: string | null, tempId: string, message: ChatMessage) => void;
  removeMessage: (conversationId: string | null, messageId: string | number) => void;
  /** Moves drafted messages under a real conversation id once the server replies. */
  adoptDraft: (conversationId: string) => void;
  setSending: (value: boolean) => void;
  setLoadingConversation: (value: boolean) => void;
  setSearch: (value: string) => void;
  archiveConversation: (externalId: string) => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messagesByConversation: {},
  draftMessages: [],
  isSending: false,
  isLoadingConversation: false,
  search: '',

  setConversations: (conversations) => set({ conversations }),

  upsertConversation: (conversation) =>
    set((state) => {
      const index = state.conversations.findIndex(
        (c) => c.external_id === conversation.external_id,
      );
      if (index === -1) return { conversations: [conversation, ...state.conversations] };
      const next = [...state.conversations];
      next[index] = { ...next[index], ...conversation };
      return { conversations: next };
    }),

  setActiveConversation: (id) => set({ activeConversationId: id }),

  setMessages: (conversationId, messages) =>
    set((state) => ({
      messagesByConversation: { ...state.messagesByConversation, [conversationId]: messages },
    })),

  appendMessage: (conversationId, message) =>
    set((state) => {
      if (!conversationId) return { draftMessages: [...state.draftMessages, message] };
      const existing = state.messagesByConversation[conversationId] ?? [];
      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: [...existing, message],
        },
      };
    }),

  replaceMessage: (conversationId, tempId, message) =>
    set((state) => {
      const swap = (list: ChatMessage[]) =>
        list.map((m) => (String(m.id) === tempId ? message : m));
      if (!conversationId) return { draftMessages: swap(state.draftMessages) };
      const existing = state.messagesByConversation[conversationId] ?? [];
      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: swap(existing),
        },
      };
    }),

  removeMessage: (conversationId, messageId) =>
    set((state) => {
      const drop = (list: ChatMessage[]) =>
        list.filter((m) => String(m.id) !== String(messageId));
      if (!conversationId) return { draftMessages: drop(state.draftMessages) };
      const existing = state.messagesByConversation[conversationId] ?? [];
      return {
        messagesByConversation: {
          ...state.messagesByConversation,
          [conversationId]: drop(existing),
        },
      };
    }),

  adoptDraft: (conversationId) => {
    const { draftMessages, messagesByConversation } = get();
    if (draftMessages.length === 0) return;
    const existing = messagesByConversation[conversationId] ?? [];
    set({
      messagesByConversation: {
        ...messagesByConversation,
        [conversationId]: [...existing, ...draftMessages],
      },
      draftMessages: [],
    });
  },

  setSending: (isSending) => set({ isSending }),
  setLoadingConversation: (isLoadingConversation) => set({ isLoadingConversation }),
  setSearch: (search) => set({ search }),

  archiveConversation: (externalId) =>
    set((state) => ({
      conversations: state.conversations.filter((c) => c.external_id !== externalId),
      activeConversationId:
        state.activeConversationId === externalId ? null : state.activeConversationId,
    })),

  reset: () =>
    set({
      conversations: [],
      activeConversationId: null,
      messagesByConversation: {},
      draftMessages: [],
      isSending: false,
      isLoadingConversation: false,
      search: '',
    }),
}));
