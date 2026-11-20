/**
 * Gemini AI Service for StudyInk
 * Provides resilient access to Google's Gemini models with automatic fallback and retry.
 */

const ACTIVE_MODELS = [
  'models/gemini-flash-lite-latest',
  'models/gemini-3.5-flash-lite',
  'models/gemini-3.1-flash-lite',
  'models/gemini-3.6-flash',
  'models/gemini-flash-latest',
  'models/gemini-3.5-flash',
  'models/gemini-3.7-flash',
];

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface StudyCitation {
  documentTitle: string;
  chunkIndex?: number;
  snippet?: string;
}

export interface StudyAIResponse {
  content: string;
  sources: StudyCitation[];
  suggestedQuestions: string[];
}

export type StreamChatEvent =
  | { type: 'sources'; sources: StudyCitation[] }
  | { type: 'token'; text: string }
  | { type: 'done'; fullContent: string; sources: StudyCitation[]; suggestedQuestions: string[] }
  | { type: 'error'; error: string };

function buildChatPayload(
  messages: ChatMessage[],
  documentContext: { title: string; content: string }[]
) {
  let contextBlock = '';
  const availableSources: StudyCitation[] = [];

  if (documentContext.length > 0) {
    contextBlock = `\n\n--- UPLOADED STUDY MATERIALS ---\n` +
      documentContext.map((doc, idx) => {
        availableSources.push({ documentTitle: doc.title });
        return `[DOCUMENT ${idx + 1}: ${doc.title}]\n${doc.content}\n[END DOCUMENT ${idx + 1}]`;
      }).join('\n\n') +
      `\n--- END OF STUDY MATERIALS ---\n`;
  } else {
    contextBlock = `\n\n(Note: No uploaded document was selected for this query. Offer helpful academic explanations and encourage the student to upload or select their study notes.)\n`;
  }

  const systemInstruction = `You are "StudyInk AI", an intelligent, encouraging, and highly effective digital study tutor and academic companion.

Your primary mission is to help the student master their study materials with clarity, insight, and confidence.

GUIDELINES:
1. GROUNDING: If study materials are provided above, base your answers strictly and accurately on them. 
2. CITATIONS: Do NOT add inline citations (like "[Source: X]") into your text. The UI automatically displays the sources used at the bottom of the message. Just write naturally and seamlessly.
3. ACCURACY & HONESTY: If a user asks a specific question about their notes/document and the answer is NOT present in the provided materials, clearly and politely inform them: "I couldn't find this topic in your uploaded materials. Would you like me to explain the general academic concept or help you upload notes on this?"
4. TEACHING STYLE:
   - Use a clear, engaging, notebook-friendly study style.
   - Use bold highlights, bullet points, clean headings, and numbered steps.
   - Break complex ideas into bite-sized analogies or simplified summaries.
   - When appropriate, conclude with a quick 1-sentence "💡 Study Tip" or memory trick.
5. FOLLOW-UP QUESTIONS: At the very end of your response, provide 2 or 3 brief suggested follow-up study questions on a new line prefixed with "SUGGESTED_QUESTIONS:" separated by " | ".
Example:
SUGGESTED_QUESTIONS: What are the key stages of mitosis? | How does this compare to meiosis? | Can you quiz me on this topic?`;

  const formattedContents = [
    {
      role: 'user',
      parts: [
        {
          text: `SYSTEM INSTRUCTIONS & CONTEXT:\n${systemInstruction}\n${contextBlock}\n\nPlease assist the student.`
        }
      ]
    },
    {
      role: 'model',
      parts: [
        {
          text: `Understood! I am StudyInk AI, your personal study tutor. I will provide clear, grounded, and well-structured answers based on your study materials.`
        }
      ]
    },
    ...messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }))
  ];

  return { formattedContents, availableSources };
}

/**
 * Generates an AI Study Assistant stream grounded in provided document context.
 * Streams tokens in real-time and isolates suggested questions cleanly.
 */
export async function* generateStudyChatStream(
  messages: ChatMessage[],
  documentContext: { title: string; content: string }[],
  apiKey?: string
): AsyncGenerator<StreamChatEvent, void, unknown> {
  const key = apiKey || process.env.GEMINI_API_KEY;
  if (!key) {
    yield { type: 'error', error: 'GEMINI_API_KEY is not configured on the server.' };
    return;
  }

  const { formattedContents, availableSources } = buildChatPayload(messages, documentContext);

  // Yield sources immediately so client UI shows sources used upfront
  yield { type: 'sources', sources: availableSources };

  let lastError: any = null;

  for (const model of ACTIVE_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/${model}:streamGenerateContent?alt=sse&key=${key}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: formattedContents,
              generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 2048,
              }
            })
          }
        );

        if (!response.ok) {
          if (response.status === 503 || response.status === 429) {
            if (attempt === 0) {
              const waitTime = response.status === 429 ? 2000 : 1200;
              await new Promise(resolve => setTimeout(resolve, waitTime));
              continue;
            }
          }
          const errText = await response.text();
          console.warn(`[Gemini Stream] Model ${model} returned ${response.status}: ${errText.slice(0, 150)}`);
          if (response.status === 429) {
            lastError = new Error('Free tier rate limit reached (15 requests/min). Please wait 10-15 seconds before sending another question.');
          } else {
            lastError = new Error(`AI service temporarily unavailable (${response.status}).`);
          }
          break; // try next model
        }

        if (!response.body) {
          throw new Error('No readable response body received from AI stream.');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let emittedLength = 0;
        let foundMarker = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const jsonStr = line.slice(6).trim();
              if (jsonStr) {
                try {
                  const data = JSON.parse(jsonStr);
                  const partText = data.candidates?.[0]?.content?.parts?.[0]?.text;
                  if (partText) {
                    accumulated += partText;

                    const markerIndex = accumulated.indexOf('SUGGESTED_QUESTIONS:');
                    if (markerIndex !== -1) {
                      foundMarker = true;
                      // Emit any remaining content before the marker
                      if (markerIndex > emittedLength) {
                        const beforeMarker = accumulated.slice(emittedLength, markerIndex);
                        if (beforeMarker) {
                          yield { type: 'token', text: beforeMarker };
                        }
                        emittedLength = accumulated.length;
                      }
                    } else if (!foundMarker) {
                      // Hold back the trailing 25 characters in case SUGGESTED_QUESTIONS starts forming
                      const safeLength = Math.max(0, accumulated.length - 25);
                      if (safeLength > emittedLength) {
                        const toEmit = accumulated.slice(emittedLength, safeLength);
                        yield { type: 'token', text: toEmit };
                        emittedLength = safeLength;
                      }
                    }
                  }
                } catch {
                  // Ignore JSON parse errors for non-data chunks
                }
              }
            }
          }
        }

        // Stream completed - finalize output
        let fullContent = accumulated;
        let suggestedQuestions: string[] = [];

        const markerIndex = accumulated.indexOf('SUGGESTED_QUESTIONS:');
        if (markerIndex !== -1) {
          fullContent = accumulated.slice(0, markerIndex).trim();
          const rawQuestions = accumulated.slice(markerIndex + 'SUGGESTED_QUESTIONS:'.length).trim();
          suggestedQuestions = rawQuestions
            .split('|')
            .map(q => q.trim().replace(/^[-*•0-9.)\s]+/, ''))
            .filter(q => q.length > 3);
        } else {
          // Emit whatever remained un-emitted
          if (emittedLength < accumulated.length) {
            const remainder = accumulated.slice(emittedLength);
            yield { type: 'token', text: remainder };
          }
          fullContent = accumulated.trim();
        }

        // Filter cited sources
        const citedSources: StudyCitation[] = [];
        for (const source of availableSources) {
          if (fullContent.toLowerCase().includes(source.documentTitle.toLowerCase())) {
            citedSources.push(source);
          }
        }
        const finalSources = citedSources.length > 0 ? citedSources : availableSources;

        yield {
          type: 'done',
          fullContent,
          sources: finalSources,
          suggestedQuestions: suggestedQuestions.slice(0, 3),
        };

        return; // Stream succeeded
      } catch (err: any) {
        console.warn(`[Gemini Stream] Error with model ${model}:`, err.message);
        lastError = err;
      }
    }
  }

  yield {
    type: 'error',
    error: lastError?.message || 'The AI study engine is temporarily busy. Please wait a few seconds and try again.'
  };
}

/**
 * Generates an AI Study Assistant response grounded in provided document context.
 */
export async function generateStudyChatResponse(
  messages: ChatMessage[],
  documentContext: { title: string; content: string }[],
  apiKey?: string
): Promise<StudyAIResponse> {
  const key = apiKey || process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const { formattedContents, availableSources } = buildChatPayload(messages, documentContext);

  let lastError: any = null;

  for (const model of ACTIVE_MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/${model}:generateContent?key=${key}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: formattedContents,
              generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 2048,
              }
            })
          }
        );

        if (response.ok) {
          const data = await response.json();
          const candidateText = data.candidates?.[0]?.content?.parts
            ?.map((p: any) => p.text || '')
            ?.filter(Boolean)
            ?.join('\n')
            ?.trim();

          if (candidateText) {
            return parseAIResponse(candidateText, availableSources);
          }
        }

        // If 503 or 429, wait briefly and retry
        if (response.status === 503 || response.status === 429) {
          if (attempt === 0) {
            const waitTime = response.status === 429 ? 2000 : 1200;
            await new Promise(resolve => setTimeout(resolve, waitTime));
            continue;
          }
        }

        const errText = await response.text();
        console.warn(`[Gemini Chat] Model ${model} returned ${response.status}: ${errText.slice(0, 150)}`);
        
        if (response.status === 429) {
          lastError = new Error('Free tier rate limit reached (15 requests/min). Please wait 10-15 seconds before sending another question.');
        } else {
          lastError = new Error(`AI service temporarily unavailable (${response.status}). Please try again in a moment.`);
        }
        break; // try next model
      } catch (err: any) {
        console.warn(`[Gemini Chat] Failed with model ${model}:`, err.message);
        lastError = err;
      }
    }
  }

  throw lastError || new Error('The AI study engine is temporarily busy. Please wait a few seconds and try again.');
}

function parseAIResponse(rawText: string, availableSources: StudyCitation[]): StudyAIResponse {
  let content = rawText;
  let suggestedQuestions: string[] = [];

  const markerIndex = content.lastIndexOf('SUGGESTED_QUESTIONS:');
  if (markerIndex !== -1) {
    const rawQuestions = content.slice(markerIndex + 'SUGGESTED_QUESTIONS:'.length).trim();
    content = content.slice(0, markerIndex).trim();
    suggestedQuestions = rawQuestions
      .split('|')
      .map(q => q.trim().replace(/^[-*•0-9.)\s]+/, ''))
      .filter(q => q.length > 3);
  }

  // Detect which sources were cited in the text
  const citedSources: StudyCitation[] = [];
  for (const source of availableSources) {
    if (content.toLowerCase().includes(source.documentTitle.toLowerCase())) {
      citedSources.push(source);
    }
  }

  const finalSources = citedSources.length > 0 ? citedSources : availableSources;

  return {
    content,
    sources: finalSources,
    suggestedQuestions: suggestedQuestions.slice(0, 3)
  };
}
