import type { Metadata } from 'next';
import ChatView from '@/components/chat/ChatView';

export const metadata: Metadata = {
  title: 'Chat',
  description: 'Ask YieldSense AI about your crops, weather and market prices.',
};

export default function ConversationPage({
  params,
}: {
  params: { conversationId: string };
}) {
  return <ChatView conversationId={params.conversationId} />;
}
