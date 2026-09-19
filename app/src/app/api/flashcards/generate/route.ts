import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const maxDuration = 60;

interface GeneratedCard {
  front: string;
  back: string;
}

const CANDIDATE_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.6-flash',
  'gemini-flash-latest',
  'gemini-3.5-flash',
  'gemini-3.7-flash',
];

function cleanAndParseJSON(text: string): any {
  if (!text) return null;
  // 1. Direct parse
  try {
    return JSON.parse(text);
  } catch {}

  // 2. Strip code fences
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3);
  }
  cleaned = cleaned.trim();

  try {
    return JSON.parse(cleaned);
  } catch {}

  // 3. Array bounds
  const startIdx = cleaned.indexOf('[');
  const endIdx = cleaned.lastIndexOf(']');
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    try {
      return JSON.parse(cleaned.slice(startIdx, endIdx + 1));
    } catch {}
  }

  // 4. Object wrapper { flashcards: [...] } or { cards: [...] }
  const objStart = cleaned.indexOf('{');
  const objEnd = cleaned.lastIndexOf('}');
  if (objStart !== -1 && objEnd !== -1 && objEnd > objStart) {
    try {
      const obj = JSON.parse(cleaned.slice(objStart, objEnd + 1));
      if (Array.isArray(obj.flashcards)) return obj.flashcards;
      if (Array.isArray(obj.cards)) return obj.cards;
    } catch {}
  }

  return null;
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { documentId, topic, count = 10, title: customTitle } = body;

    let sourceText = '';
    let deckTitle = customTitle || 'Study Set';
    let deckDescription = '';

    if (documentId) {
      // Fetch document metadata
      const { data: doc } = await supabase
        .from('documents')
        .select('title, file_name, summary')
        .eq('id', documentId)
        .single();

      if (doc) {
        deckTitle = customTitle || `${doc.title || doc.file_name} Flashcards`;
        deckDescription = `Generated from ${doc.title || doc.file_name}`;
      }

      // Fetch first 25 chunks (~15k characters)
      const { data: chunks } = await supabase
        .from('document_chunks')
        .select('content')
        .eq('document_id', documentId)
        .order('chunk_index', { ascending: true })
        .limit(25);

      if (chunks && chunks.length > 0) {
        sourceText = chunks.map((c: { content: string }) => c.content).join('\n\n').slice(0, 16000);
      } else if (doc?.summary) {
        sourceText = doc.summary;
      } else if (doc?.title || doc?.file_name) {
        sourceText = `Topic: ${doc.title || doc.file_name}`;
      }
    } else if (topic) {
      deckTitle = customTitle || `${topic} Flashcards`;
      deckDescription = `Generated for topic: ${topic}`;
      sourceText = `Topic: ${topic}`;
    }

    if (!sourceText || !sourceText.trim()) {
      return NextResponse.json(
        { error: 'No study material or topic provided to generate flashcards.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 });
    }

    const cardCount = Math.min(Math.max(Number(count) || 10, 3), 30);

    const prompt = `You are an expert academic tutor creating flashcards for active recall study.
Analyze the following study material and generate exactly ${cardCount} high-yield flashcards covering key definitions, fundamental concepts, formulas, and important distinctions.

For each card:
- "front": A clear, direct concept, question, or term (e.g. "What is Long-Term Potentiation?", "Define Polymorphism", "What is the primary function of Mitochondria?").
- "back": A complete, clear, and high-yield explanation or answer (1-3 sentences).

Return a valid JSON array of objects with exactly "front" and "back" keys.

Study Material:
${sourceText}`;

    let generatedCards: GeneratedCard[] = [];

    for (const model of CANDIDATE_MODELS) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 18000);

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 3000,
                responseMimeType: 'application/json'
              }
            })
          }
        ).catch(() => null);

        clearTimeout(timeout);

        if (response && response.ok) {
          const data = await response.json();
          const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = cleanAndParseJSON(rawText);
            if (Array.isArray(parsed) && parsed.length > 0) {
              generatedCards = parsed
                .filter((item: any) => item && typeof item.front === 'string' && typeof item.back === 'string')
                .map((item: any) => ({
                  front: item.front.trim(),
                  back: item.back.trim()
                }));
              if (generatedCards.length > 0) {
                console.log(`[Flashcard Gen] Successfully generated ${generatedCards.length} cards with ${model}`);
                break;
              }
            }
          }
        }
      } catch (err) {
        console.warn(`[Flashcard Gen] Failed with ${model}:`, err);
      }
    }

    if (generatedCards.length === 0) {
      return NextResponse.json(
        { error: 'Failed to generate flashcards from the provided content. Please try again.' },
        { status: 500 }
      );
    }

    // Insert Deck into flashcard_decks table
    const { data: deck, error: deckError } = await supabase
      .from('flashcard_decks')
      .insert({
        user_id: user.id,
        document_id: documentId || null,
        title: deckTitle,
        description: deckDescription,
      })
      .select()
      .single();

    if (deckError || !deck) {
      console.error('Error creating flashcard deck:', deckError);
      return NextResponse.json({ error: deckError?.message || 'Database error creating deck' }, { status: 500 });
    }

    // Insert Cards into flashcards table
    const cardsToInsert = generatedCards.map((card, idx) => ({
      deck_id: deck.id,
      user_id: user.id,
      front: card.front,
      back: card.back,
      is_mastered: false,
      order_index: idx
    }));

    const { data: insertedCards, error: cardsError } = await supabase
      .from('flashcards')
      .insert(cardsToInsert)
      .select()
      .order('order_index', { ascending: true });

    if (cardsError) {
      console.error('Error inserting flashcards:', cardsError);
      return NextResponse.json({ error: cardsError.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      deck,
      cards: insertedCards || []
    });

  } catch (error: any) {
    console.error('Error in /api/flashcards/generate:', error);
    return NextResponse.json({ error: error?.message || 'Unexpected server error' }, { status: 500 });
  }
}
