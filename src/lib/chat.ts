import api from './api';
import type {
  ChatRequest,
  ChatResponse,
  Conversation,
  ConversationDetail,
} from '@/types/api';

export async function sendChatMessage(payload: ChatRequest): Promise<ChatResponse> {
  const { data } = await api.post<ChatResponse>('/chat', payload);
  return data;
}

export async function createConversation(sessionId: string): Promise<string> {
  const { data } = await api.post<{ conversation_id: string }>(
    '/chat/new-conversation',
    null,
    { params: { session_id: sessionId } },
  );
  return data.conversation_id;
}

/**
 * `external_id` is nullable in the API schema but the whole chat UI keys and
 * routes on it, so fall back to the numeric id for any row missing one.
 */
function withStableId(conversation: Conversation): Conversation {
  return {
    ...conversation,
    external_id: conversation.external_id || String(conversation.id),
  };
}

export async function listConversations(
  farmerId: number,
  status: 'active' | 'archived' | 'all' = 'active',
): Promise<Conversation[]> {
  const { data } = await api.get<Conversation[]>('/chat/conversations', {
    params: { farmer_id: farmerId, status },
  });
  return Array.isArray(data) ? data.map(withStableId) : [];
}

export async function getConversation(conversationId: string): Promise<ConversationDetail> {
  const { data } = await api.get<ConversationDetail>(`/chat/conversations/${conversationId}`);
  return { ...withStableId(data), messages: data.messages ?? [] };
}

export async function archiveConversation(conversationId: string): Promise<void> {
  await api.post(`/chat/conversations/${conversationId}/archive`);
}

export async function markConversationRead(conversationId: string): Promise<void> {
  await api.post(`/chat/conversations/${conversationId}/read`);
}

/** First line of the farmer's opening message, used as a provisional title. */
export function titleFromMessage(message: string): string {
  const clean = message.trim().replace(/\s+/g, ' ');
  return clean.length > 52 ? `${clean.slice(0, 52)}…` : clean || 'New conversation';
}
