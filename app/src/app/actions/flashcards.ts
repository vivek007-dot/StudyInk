'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface Flashcard {
  id: string;
  deck_id: string;
  user_id: string;
  front: string;
  back: string;
  is_mastered: boolean;
  order_index: number;
  created_at: string;
}

export interface FlashcardDeck {
  id: string;
  user_id: string;
  document_id: string | null;
  title: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  cards_count?: number;
  mastered_count?: number;
}

/**
 * Fetches all flashcard decks for the authenticated user, including card statistics.
 */
export async function fetchFlashcardDecks() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Not authenticated', decks: [] };
  }

  const { data: decks, error: decksError } = await supabase
    .from('flashcard_decks')
    .select('*')
    .order('created_at', { ascending: false });

  if (decksError) {
    console.error('Error fetching flashcard decks:', decksError);
    return { error: decksError.message, decks: [] };
  }

  // Fetch flashcard stats for each deck
  const { data: cards, error: cardsError } = await supabase
    .from('flashcards')
    .select('id, deck_id, is_mastered');

  if (cardsError) {
    console.error('Error fetching cards stats:', cardsError);
  }

  const enrichedDecks: FlashcardDeck[] = (decks || []).map(deck => {
    const deckCards = (cards || []).filter(c => c.deck_id === deck.id);
    const masteredCount = deckCards.filter(c => c.is_mastered).length;
    return {
      ...deck,
      cards_count: deckCards.length,
      mastered_count: masteredCount,
    };
  });

  return { decks: enrichedDecks };
}

/**
 * Fetches a single deck and all of its ordered flashcards.
 */
export async function fetchDeckWithCards(deckId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const { data: deck, error: deckError } = await supabase
    .from('flashcard_decks')
    .select('*')
    .eq('id', deckId)
    .single();

  if (deckError || !deck) {
    return { error: deckError?.message || 'Deck not found' };
  }

  const { data: cards, error: cardsError } = await supabase
    .from('flashcards')
    .select('*')
    .eq('deck_id', deckId)
    .order('order_index', { ascending: true });

  if (cardsError) {
    return { error: cardsError.message };
  }

  return { deck, cards: cards || [] };
}

/**
 * Toggles or updates the mastered status of a single flashcard.
 */
export async function toggleCardMastered(cardId: string, isMastered: boolean) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const { data, error } = await supabase
    .from('flashcards')
    .update({ is_mastered: isMastered, updated_at: new Date().toISOString() })
    .eq('id', cardId)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    console.error('Error updating flashcard mastery:', error);
    return { error: error.message };
  }

  return { success: true, card: data };
}

/**
 * Resets all flashcards in a deck to unmastered (for fresh review).
 */
export async function resetDeckMastery(deckId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const { error } = await supabase
    .from('flashcards')
    .update({ is_mastered: false, updated_at: new Date().toISOString() })
    .eq('deck_id', deckId)
    .eq('user_id', user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/dashboard/flashcards');
  return { success: true };
}

/**
 * Deletes a flashcard deck and all associated cards (via cascade).
 */
export async function deleteFlashcardDeck(deckId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const { error } = await supabase
    .from('flashcard_decks')
    .delete()
    .eq('id', deckId)
    .eq('user_id', user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/dashboard/flashcards');
  return { success: true };
}
