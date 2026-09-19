import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { splitTextIntoChunks } from '@/lib/ai/text-splitter';
const pdfParse = require('pdf-parse/lib/pdf-parse.js');
import mammoth from 'mammoth';

export const maxDuration = 60;

async function updateStatus(documentId: string, status: string, supabaseClient: any) {
  try {
    const { error } = await supabaseClient
      .from('documents')
      .update({ status })
      .eq('id', documentId);
    if (error) {
      console.error(`Failed to update status to ${status}:`, error);
    }
  } catch (err) {
    console.error(`Exception updating status to ${status}:`, err);
  }
}

// Background non-blocking embedding generator (optional enhancement)
async function generateEmbeddingsInBackground(
  documentId: string,
  chunks: string[],
  userId: string,
  apiKey: string,
  supabase: any
) {
  try {
    if (!apiKey || chunks.length === 0) return;

    // Use Gemini embedding endpoint with small batch size
    const batchSize = 20;
    const firstBatch = chunks.slice(0, batchSize);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000); // 6s timeout max

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:batchEmbedContents?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          requests: firstBatch.map(chunk => ({
            model: 'models/gemini-embedding-001',
            content: { parts: [{ text: chunk.slice(0, 1000) }] },
            outputDimensionality: 768
          }))
        })
      }
    ).catch(err => {
      console.warn('[Background Embedding] Skipped:', err.message);
      return null;
    });

    clearTimeout(timeout);

    if (response && response.ok) {
      const data = await response.json();
      const embeddings = data.embeddings || [];
      
      // Update the embeddings in document_chunks if available
      for (let i = 0; i < embeddings.length; i++) {
        if (embeddings[i]?.values) {
          await supabase
            .from('document_chunks')
            .update({ embedding: embeddings[i].values })
            .eq('document_id', documentId)
            .eq('chunk_index', i);
        }
      }
      console.log(`[Background Embedding] Successfully indexed ${embeddings.length} chunks for ${documentId}`);
    }
  } catch (err: any) {
    console.warn('[Background Embedding] Optional indexing note:', err?.message);
  }
}

// Robust summary generator using active Gemini flash models
async function generateSummaryText(chunks: string[], apiKey: string): Promise<string | null> {
  if (!apiKey || chunks.length === 0) return null;

  const textToSummarize = chunks.slice(0, 3).join('\n\n').slice(0, 3000);
  const models = [
    'gemini-flash-lite-latest',
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-3.6-flash',
    'gemini-flash-latest',
    'gemini-3.5-flash',
    'gemini-3.7-flash',
  ];

  for (const model of models) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000); // 6s timeout

      const response = await fetch(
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
      ).catch(err => {
        console.warn(`[Summary Generation] Model ${model} fetch failed:`, err.message);
        return null;
      });

      clearTimeout(timeout);

      if (response && response.ok) {
        const data = await response.json();
        const summaryText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (summaryText) {
          return summaryText;
        }
      }
    } catch (err: any) {
      console.warn(`[Summary Generation] Error with ${model}:`, err?.message);
    }
  }

  return null;
}

export async function POST(req: NextRequest) {
  let documentId: string | null = null;
  let supabase: any = null;

  try {
    const body = await req.json();
    documentId = body.documentId;
    if (!documentId) {
      return NextResponse.json({ error: 'Missing documentId' }, { status: 400 });
    }

    try {
      supabase = await createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    } catch (authErr: any) {
      return NextResponse.json({ error: 'Authentication failed: ' + (authErr?.message || 'Unauthorized') }, { status: 401 });
    }

    const { data: { user } } = await supabase.auth.getUser();

    // Mark as processing while extracting text
    await updateStatus(documentId, 'processing', supabase);

    // Get document record
    const { data: doc, error: docError } = await supabase
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .eq('user_id', user.id)
      .single();

    if (docError || !doc) {
      console.error(`Document fetch failed for ID ${documentId}:`, docError);
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    let extractedText = '';
    let parseErrorFinal: any = null;
    let success = false;

    // Retry loop for downloading and parsing (fixes 'bad XRef entry' on immediate upload)
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const { data: fileData, error: downloadError } = await supabase.storage
          .from('documents')
          .download(doc.storage_path);

        if (downloadError || !fileData) {
          throw new Error('Storage download failed');
        }

        const buffer = Buffer.from(await fileData.arrayBuffer());
        
        const isPdf = doc.file_type === 'application/pdf' || doc.file_name?.toLowerCase().endsWith('.pdf');
        const isDocx = doc.file_type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || doc.file_name?.toLowerCase().endsWith('.docx');
        const isTxt = doc.file_type === 'text/plain' || doc.file_name?.toLowerCase().endsWith('.txt') || doc.file_name?.toLowerCase().endsWith('.md');

        if (isPdf) {
          const pdfData = await pdfParse(buffer);
          extractedText = pdfData.text || '';
        } else if (isDocx) {
          const result = await mammoth.extractRawText({ buffer });
          extractedText = result.value || '';
        } else {
          extractedText = buffer.toString('utf-8');
        }

        success = true;
        break; // Successfully downloaded and parsed, exit loop
      } catch (err: any) {
        console.warn(`[Document Process] Attempt ${attempt} failed:`, err?.message);
        parseErrorFinal = err;
        if (attempt < 3) {
          // Wait 2 seconds before retrying to let storage nodes sync
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }

    if (!success) {
      console.error('Error parsing file content after retries:', parseErrorFinal);
      await updateStatus(documentId, 'failed', supabase);
      return NextResponse.json({ error: `Failed to extract text: ${parseErrorFinal?.message || 'Parse error'}` }, { status: 500 });
    }

    // If text is empty (e.g. image-only PDF without OCR)
    if (!extractedText || !extractedText.trim()) {
      console.warn(`No text extracted from document ${documentId}`);
      extractedText = `Document: ${doc.title || doc.file_name}\n(No readable text layer detected in this file).`;
    }

    // Split text into semantic chunks
    const chunks = splitTextIntoChunks(extractedText);
    if (chunks.length === 0) {
      chunks.push(extractedText.slice(0, 3000));
    }

    // Clean up any existing chunks for this document
    await supabase.from('document_chunks').delete().eq('document_id', documentId);

    // Save chunks to Supabase immediately (takes < 200ms)
    const rowsToInsert = chunks.map((chunk, idx) => ({
      document_id: documentId,
      user_id: user.id,
      chunk_index: idx,
      content: chunk,
    }));

    const { error: insertError } = await supabase
      .from('document_chunks')
      .insert(rowsToInsert);

    if (insertError) {
      console.error('Error inserting chunks:', insertError);
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // Generate concise AI summary
    let summary: string | null = null;
    if (apiKey) {
      summary = await generateSummaryText(chunks, apiKey);
    }

    // Mark document as READY and save the summary
    const updatePayload: { status: string; summary?: string } = { status: 'ready' };
    if (summary) {
      updatePayload.summary = summary;
    }

    const { error: updateError } = await supabase
      .from('documents')
      .update(updatePayload)
      .eq('id', documentId);

    if (updateError) {
      console.error('Error updating document status/summary:', updateError);
      await updateStatus(documentId, 'ready', supabase);
    } else {
      console.log(`[Document Process] Document ${documentId} ready with summary: ${!!summary}`);
    }

    // Trigger optional non-blocking background embedding enhancement
    if (apiKey) {
      generateEmbeddingsInBackground(documentId, chunks, user.id, apiKey, supabase).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      documentId,
      chunksCount: chunks.length,
      status: 'ready',
      summary
    });

  } catch (error: any) {
    console.error('Unhandled error in /api/documents/process:', error);
    if (documentId && supabase) {
      await updateStatus(documentId, 'failed', supabase);
    }
    return NextResponse.json(
      { error: error?.message || 'An unexpected error occurred during processing' },
      { status: 500 }
    );
  }
}
