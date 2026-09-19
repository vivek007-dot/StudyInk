import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const maxDuration = 60;

interface GeneratedQuestion {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
  difficulty?: string;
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

  // 4. Object wrapper { questions: [...] }
  const objStart = cleaned.indexOf('{');
  const objEnd = cleaned.lastIndexOf('}');
  if (objStart !== -1 && objEnd !== -1 && objEnd > objStart) {
    try {
      const obj = JSON.parse(cleaned.slice(objStart, objEnd + 1));
      if (Array.isArray(obj.questions)) return obj.questions;
      if (Array.isArray(obj.quiz)) return obj.quiz;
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
    const { documentId, topic, count = 5, difficulty = 'medium', title: customTitle } = body;

    let sourceText = '';
    let quizTitle = customTitle || 'Practice Quiz';
    let quizDescription = '';

    if (documentId) {
      const { data: doc } = await supabase
        .from('documents')
        .select('title, file_name, summary')
        .eq('id', documentId)
        .single();

      if (doc) {
        quizTitle = customTitle || `${doc.title || doc.file_name} Quiz`;
        quizDescription = `Practice test generated from ${doc.title || doc.file_name}`;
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
      quizTitle = customTitle || `${topic} Quiz`;
      quizDescription = `Practice test for topic: ${topic}`;
      sourceText = `Study Topic: ${topic}`;
    }

    if (!sourceText || !sourceText.trim()) {
      return NextResponse.json(
        { error: 'No study material or topic provided to generate a quiz.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY not configured on server' }, { status: 500 });
    }

    const questionCount = Math.min(Math.max(Number(count) || 5, 3), 20);

    const prompt = `You are an expert academic tutor creating a multiple-choice practice quiz for a student.
Analyze the following study material and generate exactly ${questionCount} high-yield multiple-choice questions.

Difficulty Level: ${difficulty}

Rules for each question:
1. "question": A clear, thought-provoking question testing comprehension or application.
2. "options": An array of exactly 4 distinct, plausible options.
3. "correct_index": The integer index (0, 1, 2, or 3) indicating the single correct answer in the "options" array.
4. "explanation": A detailed, educational explanation of why the correct option is right and why other options are incorrect (2-3 sentences).
5. "difficulty": "${difficulty}".

Return ONLY a valid JSON array of objects matching the schema.

Study Material:
${sourceText}`;

    let generatedQuestions: GeneratedQuestion[] = [];
    let lastErrorDetails = '';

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
                maxOutputTokens: 3500,
                responseMimeType: 'application/json'
              }
            })
          }
        ).catch((err) => {
          lastErrorDetails = `Fetch failed (${model}): ${err?.message}`;
          return null;
        });

        clearTimeout(timeout);

        if (response && response.ok) {
          const data = await response.json();
          const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = cleanAndParseJSON(rawText);
            if (Array.isArray(parsed) && parsed.length > 0) {
              generatedQuestions = parsed
                .filter((q: any) => 
                  q && 
                  typeof q.question === 'string' && 
                  Array.isArray(q.options) && 
                  q.options.length >= 2 &&
                  typeof q.correct_index === 'number' &&
                  q.correct_index >= 0 && 
                  q.correct_index < q.options.length
                )
                .map((q: any) => ({
                  question: q.question.trim(),
                  options: q.options.map((opt: any) => String(opt).trim()),
                  correct_index: q.correct_index,
                  explanation: String(q.explanation || 'Review the study material for further context.').trim(),
                  difficulty: q.difficulty || difficulty
                }));

              if (generatedQuestions.length > 0) {
                console.log(`[Quiz Gen] Successfully generated ${generatedQuestions.length} questions using ${model}`);
                break;
              }
            }
          }
        } else if (response) {
          const errBody = await response.text();
          lastErrorDetails = `Model ${model} HTTP ${response.status}: ${errBody.slice(0, 100)}`;
          console.warn(`[Quiz Gen] ${lastErrorDetails}`);
        }
      } catch (err: any) {
        lastErrorDetails = `Model ${model} exception: ${err?.message}`;
        console.warn(`[Quiz Gen] ${lastErrorDetails}`);
      }
    }

    if (generatedQuestions.length === 0) {
      return NextResponse.json(
        { error: 'Failed to generate quiz questions from this material. Please try again. ' + (lastErrorDetails ? `(${lastErrorDetails})` : '') },
        { status: 500 }
      );
    }

    // Insert Quiz into quizzes table
    const { data: quiz, error: quizError } = await supabase
      .from('quizzes')
      .insert({
        user_id: user.id,
        document_id: documentId || null,
        title: quizTitle,
        description: quizDescription,
        difficulty: difficulty,
      })
      .select()
      .single();

    if (quizError || !quiz) {
      console.error('Error creating quiz:', quizError);
      return NextResponse.json({ error: quizError?.message || 'Database error creating quiz' }, { status: 500 });
    }

    // Insert Questions into quiz_questions table
    const rowsToInsert = generatedQuestions.map((q, idx) => ({
      quiz_id: quiz.id,
      user_id: user.id,
      question: q.question,
      options: q.options,
      correct_index: q.correct_index,
      explanation: q.explanation,
      order_index: idx
    }));

    const { data: insertedQuestions, error: questionsError } = await supabase
      .from('quiz_questions')
      .insert(rowsToInsert)
      .select()
      .order('order_index', { ascending: true });

    if (questionsError) {
      console.error('Error inserting quiz questions:', questionsError);
      return NextResponse.json({ error: questionsError.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      quiz,
      questions: insertedQuestions || []
    });

  } catch (error: any) {
    console.error('Error in /api/quizzes/generate:', error);
    return NextResponse.json({ error: error?.message || 'Unexpected server error' }, { status: 500 });
  }
}
