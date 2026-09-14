import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { splitTextIntoChunks } from '@/lib/ai/text-splitter';
const pdfParse = require('pdf-parse/lib/pdf-parse.js');
import mammoth from 'mammoth';

export const maxDuration = 120; // Allow sufficient time for background embedding

async function updateStatus(documentId: string, status: string, supabaseClient: any) {
  try {
    const { error } = await supabaseClient
      .from('documents')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', documentId);
    if (error) {
      console.error(`Failed to update status to ${status}:`, error);
    }
  } catch (err) {
    console.error(`Exception updating status to ${status}:`, err);
  }
}

async function fetchEmbeddingsWithRetry(
  batchChunks: string[],
  apiKey: string,
  maxRetries = 3
): Promise<any[]> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:batchEmbedContents?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: batchChunks.map(chunk => ({
            model: 'models/gemini-embedding-2',
            content: { parts: [{ text: chunk }] },
            outputDimensionality: 768
          }))
        })
      }
    );

    if (response.ok) {
      const data = await response.json();
      return data.embeddings || [];
    }

    const errText = await response.text();
    let errJson: any = null;
    try { errJson = JSON.parse(errText); } catch(e) {}

    // Handle 429 Quota / Rate Limit gracefully
    if (response.status === 429 && attempt < maxRetries) {
      let delayMs = 35000; // Default wait 35s for Gemini free tier
      if (errJson?.error?.details) {
        const retryInfo = errJson.error.details.find((d: any) => d['@type']?.includes('RetryInfo'));
        if (retryInfo?.retryDelay) {
          const seconds = parseFloat(retryInfo.retryDelay.replace('s', ''));
          if (!isNaN(seconds)) delayMs = Math.ceil(seconds * 1000) + 1500;
        }
      }
      console.warn(`[Gemini Embedding] 429 Quota Exceeded. Waiting ${Math.round(delayMs / 1000)}s before retrying batch (attempt ${attempt + 1}/${maxRetries})...`);
      await new Promise(resolve => setTimeout(resolve, delayMs));
      continue;
    }

    throw new Error(`Embedding API error (${response.status}): ${errJson?.error?.message || errText}`);
  }

  throw new Error('Maximum embedding retry attempts exceeded');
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

    // Set status to processing immediately
    await updateStatus(documentId, 'processing', supabase);

    // Get document metadata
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

    // Download file from storage
    const { data: fileData, error: downloadError } = await supabase.storage
      .from('documents')
      .download(doc.storage_path);

    if (downloadError || !fileData) {
      console.error(`Storage download failed for path ${doc.storage_path}:`, downloadError);
      await updateStatus(documentId, 'failed', supabase);
      return NextResponse.json({ error: 'Failed to download file from storage' }, { status: 500 });
    }

    const buffer = Buffer.from(await fileData.arrayBuffer());
    let extractedText = '';

    // Extract text based on file type
    try {
      const isPdf = doc.file_type === 'application/pdf' || doc.file_name?.toLowerCase().endsWith('.pdf');
      const isDocx = doc.file_type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || doc.file_name?.toLowerCase().endsWith('.docx');
      const isTxt = doc.file_type === 'text/plain' || doc.file_name?.toLowerCase().endsWith('.txt') || doc.file_name?.toLowerCase().endsWith('.md');

      if (isPdf) {
        const pdfData = await pdfParse(buffer);
        extractedText = pdfData.text || '';
      } else if (isDocx) {
        const result = await mammoth.extractRawText({ buffer });
        extractedText = result.value || '';
      } else if (isTxt) {
        extractedText = buffer.toString('utf-8');
      } else {
        await updateStatus(documentId, 'failed', supabase);
        return NextResponse.json({ error: 'Unsupported file format for text extraction' }, { status: 400 });
      }
    } catch (parseError: any) {
      console.error('Error parsing file content:', parseError);
      await updateStatus(documentId, 'failed', supabase);
      return NextResponse.json({ error: `Failed to extract text: ${parseError?.message || 'Parse error'}` }, { status: 500 });
    }

    if (!extractedText || !extractedText.trim()) {
      console.warn(`No text extracted from document ${documentId}`);
      await updateStatus(documentId, 'failed', supabase);
      return NextResponse.json({ error: 'No readable text could be found in this file (scanned image PDFs without OCR are not yet supported).' }, { status: 400 });
    }

    // Split text into high-density semantic chunks (adaptive, max 60 chunks for instant single-batch embedding)
    const chunks = splitTextIntoChunks(extractedText);
    if (chunks.length === 0) {
      await updateStatus(documentId, 'failed', supabase);
      return NextResponse.json({ error: 'Document yielded 0 chunks' }, { status: 400 });
    }

    // Clean up any existing chunks for this document (e.g. on retry)
    await supabase.from('document_chunks').delete().eq('document_id', documentId);

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('Missing GEMINI_API_KEY');
      await updateStatus(documentId, 'failed', supabase);
      return NextResponse.json({ error: 'Server AI configuration error (Missing API key)' }, { status: 500 });
    }

    // Process chunks in safe batches (max 60 to easily stay within free tier quota)
    const batchSize = 60;
    const totalBatches = Math.ceil(chunks.length / batchSize);

    for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
      const start = batchIndex * batchSize;
      const batchChunks = chunks.slice(start, start + batchSize);

      const embeddings = await fetchEmbeddingsWithRetry(batchChunks, apiKey);

      if (!embeddings || embeddings.length !== batchChunks.length) {
        throw new Error('Mismatch between chunk count and embedding results');
      }

      const rowsToInsert = batchChunks.map((chunk, idx) => ({
        document_id: documentId,
        user_id: user.id,
        chunk_index: start + idx,
        content: chunk,
        embedding: embeddings[idx].values,
      }));

      const { error: insertError } = await supabase
        .from('document_chunks')
        .insert(rowsToInsert);

      if (insertError) {
        console.error(`Error inserting chunk batch ${batchIndex + 1}:`, insertError);
        throw new Error(`Database error saving chunks: ${insertError.message}`);
      }

      // If there are more batches, wait 4s to stay within the 100 requests/minute free tier limit
      if (batchIndex < totalBatches - 1) {
        await new Promise(resolve => setTimeout(resolve, 4000));
      }
    }

    // Mark document as ready
    await updateStatus(documentId, 'ready', supabase);

    return NextResponse.json({
      success: true,
      documentId,
      chunksCount: chunks.length,
      status: 'ready'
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

