'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

function isSummaryComplete(summary: string | null | undefined): boolean {
  if (!summary || typeof summary !== 'string') return false;
  const trimmed = summary.trim();
  if (trimmed.length < 35) return false;
  // Must end with punctuation or complete statement
  return /[.!?)"']\s*$/.test(trimmed);
}

async function generateSummaryFromChunks(chunks: string[], apiKey: string): Promise<string | null> {
  if (!apiKey || chunks.length === 0) return null;
  const textToSummarize = chunks.slice(0, 3).join('\n\n').slice(0, 3000);
  const models = ['gemini-3.5-flash', 'gemini-3.6-flash', 'gemini-3.7-flash'];

  for (const model of models) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `Summarize the following study document content into 2 or 3 complete, concise bullet points (1-2 sentences each). Ensure every bullet is a fully finished, complete sentence ending with a period. Do NOT use markdown bolding, start each bullet directly with • (e.g. • Point 1).\n\nDocument Content:\n${textToSummarize}`
                  }
                ]
              }
            ],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 1024,
            }
          })
        }
      ).catch(() => null);
      clearTimeout(timeout);
      if (res && res.ok) {
        const json = await res.json();
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text && text.length > 20) return text;
      }
    } catch {
      // Continue to next fallback model
    }
  }
  return null;
}

export async function fetchDocuments() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching documents:', error)
    return { error: error.message }
  }

  // Auto-backfill/fix summaries for any ready documents that don't have a complete one yet
  if (data && data.length > 0) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      const docsNeedingSummary = data.filter(d => d.status === 'ready' && !isSummaryComplete(d.summary));
      if (docsNeedingSummary.length > 0) {
        await Promise.all(
          docsNeedingSummary.map(async (doc) => {
            try {
              const { data: chunkRows } = await supabase
                .from('document_chunks')
                .select('content')
                .eq('document_id', doc.id)
                .order('chunk_index', { ascending: true })
                .limit(3);

              if (chunkRows && chunkRows.length > 0) {
                const chunks = chunkRows.map(c => c.content);
                const summary = await generateSummaryFromChunks(chunks, apiKey);
                if (summary) {
                  doc.summary = summary;
                  await supabase
                    .from('documents')
                    .update({ summary })
                    .eq('id', doc.id);
                }
              }
            } catch (err) {
              console.warn(`[Auto-Summary] Failed for document ${doc.id}:`, err);
            }
          })
        );
      }
    }
  }

  return { documents: data }
}

export async function createDocumentRecord(data: {
  title: string
  file_name: string
  file_type: string
  file_size: number
  storage_path: string
}) {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: document, error } = await supabase
    .from('documents')
    .insert([
      {
        user_id: user.id,
        status: 'processing',
        ...data,
      }
    ])
    .select()
    .single()

  if (error) {
    console.error('Error creating document:', error)
    return { error: error.message }
  }

  revalidatePath('/dashboard/documents')
  return { document }
}

export async function deleteDocument(id: string, storagePath: string) {
  const supabase = await createClient()

  // Delete from storage first
  const { error: storageError } = await supabase.storage
    .from('documents')
    .remove([storagePath])

  if (storageError) {
    console.error('Error deleting file from storage:', storageError)
    // Continue anyway to try to clean up the DB record
  }

  // Delete from database
  const { error: dbError } = await supabase
    .from('documents')
    .delete()
    .eq('id', id)

  if (dbError) {
    console.error('Error deleting document record:', dbError)
    return { error: dbError.message }
  }

  revalidatePath('/dashboard/documents')
  return { success: true }
}

export async function updateDocumentStatus(id: string, status: string) {
  const supabase = await createClient()

  // Verify auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: document, error } = await supabase
    .from('documents')
    .update({ status })
    .eq('id', id)
    .eq('user_id', user.id) // Ensure user owns the document
    .select()
    .single()

  if (error) {
    console.error('Error updating document status:', error)
    return { error: error.message }
  }

  revalidatePath('/dashboard/documents')
  return { document }
}
