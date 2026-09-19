'use server'

import { createClient } from '@/lib/supabase/server'
import { GoogleGenAI } from "@google/genai";

export async function summarizeNoteText(text: string): Promise<{ result?: string; error?: string }> {
  const supabase = await createClient()

  // Ensure user is authenticated
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { error: 'Gemini API key is not configured.' };
  }

  if (!text || text.trim().length === 0) {
    return { error: 'No text provided to summarize.' };
  }

  try {
    const client = new GoogleGenAI({ apiKey });
    const interaction = await client.interactions.create({
      model: "gemini-3.8-flash",
      input: `Summarize the following text concisely. Keep it brief and focused on the key points.\n\nText to summarize:\n${text}`,
    });

    const summary = interaction.output_text?.trim();

    if (!summary) {
      return { error: 'Failed to generate summary from AI.' };
    }

    return { result: summary };
  } catch (error: any) {
    console.error('Error in AI summarize:', error);
    return { error: error.message || 'An unexpected error occurred during summarization.' };
  }
}

export async function rewriteNoteText(text: string): Promise<{ result?: string; error?: string }> {
  const supabase = await createClient()

  // Ensure user is authenticated
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Not authenticated' }
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { error: 'Gemini API key is not configured.' };
  }

  if (!text || text.trim().length === 0) {
    return { error: 'No text provided to rewrite.' };
  }

  try {
    const client = new GoogleGenAI({ apiKey });
    const interaction = await client.interactions.create({
      model: "gemini-3.8-flash",
      input: `Rewrite and improve the following text. Fix any grammar issues, improve flow, and make it sound more professional while keeping the original meaning intact. Output only the rewritten text, without any conversational padding.\n\nText to rewrite:\n${text}`,
    });

    const rewritten = interaction.output_text?.trim();

    if (!rewritten) {
      return { error: 'Failed to generate rewrite from AI.' };
    }

    return { result: rewritten };
  } catch (error: any) {
    console.error('Error in AI rewrite:', error);
    return { error: error.message || 'An unexpected error occurred during rewriting.' };
  }
}
