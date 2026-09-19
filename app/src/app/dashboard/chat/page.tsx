import { fetchDocuments } from '@/app/actions/documents';
import { fetchConversations } from '@/app/actions/chat';
import { ChatClient } from './chat-client';

export const dynamic = 'force-dynamic';

export default async function ChatPage() {
  const [docsRes, convsRes] = await Promise.all([
    fetchDocuments(),
    fetchConversations(),
  ]);

  const documents = docsRes.documents || [];
  const conversations = convsRes.conversations || [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-3xl font-bold font-sans">AI Study Assistant</h1>
        <p className="text-muted-foreground mt-1">
          Chat, summarize, and test your knowledge directly from your uploaded materials.
        </p>
      </div>

      <ChatClient
        initialDocuments={documents}
        initialConversations={conversations}
      />
    </div>
  );
}
