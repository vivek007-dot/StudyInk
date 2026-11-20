import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateStudyChatStream, ChatMessage } from '@/lib/ai/gemini';
import { saveMessage } from '@/app/actions/chat';

export const maxDuration = 45;

// Smart chunk selection: prioritizes high-relevance chunks and overview context within a safe token budget
function selectRelevantChunks(chunks: { content: string; chunk_index: number }[], query: string, maxTotalChars = 20000): string {
  if (chunks.length === 0) return '';
  if (chunks.length <= 4) {
    return chunks.map(c => c.content).join('\n\n').slice(0, maxTotalChars);
  }

  const lowerQuery = query.toLowerCase();
  const isOverview = lowerQuery.includes('what is this') || 
                     lowerQuery.includes('summary') || 
                     lowerQuery.includes('about') || 
                     lowerQuery.includes('overview') ||
                     lowerQuery.includes('explain this') ||
                     lowerQuery.includes('tell me');

  if (isOverview) {
    const introChunks = chunks.slice(0, 4);
    const middleChunk = chunks[Math.floor(chunks.length / 2)];
    const selected = [...introChunks];
    if (middleChunk && !selected.some(c => c.chunk_index === middleChunk.chunk_index)) {
      selected.push(middleChunk);
    }
    return selected.map(c => c.content).join('\n\n').slice(0, maxTotalChars);
  }

  // Keyword relevance scoring
  const queryTerms = query
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(t => t.length > 2);

  const scored = chunks.map(chunk => {
    let score = 0;
    const lower = chunk.content.toLowerCase();
    for (const term of queryTerms) {
      if (lower.includes(term)) score += 1;
    }
    if (chunk.chunk_index === 0) score += 0.5; // boost intro chunk
    return { chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const chosen: typeof chunks = [];
  let totalLength = 0;

  for (const item of scored) {
    if (totalLength + item.chunk.content.length <= maxTotalChars || chosen.length === 0) {
      chosen.push(item.chunk);
      totalLength += item.chunk.content.length;
      if (chosen.length >= 6) break;
    }
  }

  chosen.sort((a, b) => a.chunk_index - b.chunk_index);
  return chosen.map(c => c.content).join('\n\n');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, conversationId, documentId, history = [] } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Load document context from Supabase with smart token optimization
    const documentContext: { title: string; content: string }[] = [];

    if (documentId && documentId !== 'all') {
      // Fetch specific document
      const { data: doc } = await supabase
        .from('documents')
        .select('id, title')
        .eq('id', documentId)
        .eq('user_id', user.id)
        .single();

      if (doc) {
        const { data: chunks } = await supabase
          .from('document_chunks')
          .select('content, chunk_index')
          .eq('document_id', documentId)
          .eq('user_id', user.id)
          .order('chunk_index', { ascending: true })
          .limit(40);

        if (chunks && chunks.length > 0) {
          const relevantContent = selectRelevantChunks(chunks, message, 20000);
          documentContext.push({
            title: doc.title,
            content: relevantContent
          });
        }
      }
    } else {
      // Fetch recent ready documents across the user's library
      const { data: docs } = await supabase
        .from('documents')
        .select('id, title')
        .eq('user_id', user.id)
        .eq('status', 'ready')
        .order('created_at', { ascending: false })
        .limit(4);

      if (docs && docs.length > 0) {
        for (const doc of docs) {
          const { data: chunks } = await supabase
            .from('document_chunks')
            .select('content, chunk_index')
            .eq('document_id', doc.id)
            .eq('user_id', user.id)
            .order('chunk_index', { ascending: true })
            .limit(10);

          if (chunks && chunks.length > 0) {
            const relevantContent = selectRelevantChunks(chunks, message, 8000);
            documentContext.push({
              title: doc.title,
              content: relevantContent
            });
          }
        }
      }
    }

    const chatMessages: ChatMessage[] = [
      ...history.slice(-4).map((h: { role: string; content: string }) => ({
        role: h.role as 'user' | 'assistant',
        content: h.content as string
      })),
      { role: 'user', content: message }
    ];

    // Save user message to database if conversationId is provided
    if (conversationId) {
      await saveMessage(conversationId, 'user', message).catch(() => {});
    }

    // Set up Server-Sent Events stream for real-time AI generation
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let savedToDb = false;
        try {
          for await (const event of generateStudyChatStream(chatMessages, documentContext)) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));

            // When stream completes, save assistant response to database
            if (event.type === 'done' && conversationId && !savedToDb) {
              savedToDb = true;
              await saveMessage(conversationId, 'assistant', event.fullContent, event.sources).catch(() => {});
            }
          }
        } catch (streamErr: any) {
          console.error('[Chat API Stream Error]:', streamErr);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: 'error', error: streamErr?.message || 'Streaming failed' })}\n\n`
            )
          );
        } finally {
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });

  } catch (error: any) {
    const errorMsg = error?.message || 'Failed to initialize study chat';
    console.warn('[Chat API] Initialization error:', errorMsg);
    
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}
