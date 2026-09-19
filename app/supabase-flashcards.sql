-- ==========================================================
-- Phase 7: Flashcards & Decks Schema for StudyInk
-- Run this in your Supabase SQL Editor:
-- ==========================================================

-- 1. Create flashcard_decks table
CREATE TABLE IF NOT EXISTS public.flashcard_decks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    document_id UUID REFERENCES public.documents(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT 
);

-- 2. Create flashcards table
CREATE TABLE IF NOT EXISTS public.flashcards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deck_id UUID NOT NULL REFERENCES public.flashcard_decks(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    front TEXT NOT NULL,
    back TEXT NOT NULL,
    is_mastered BOOLEAN DEFAULT false NOT NULL,
    order_index INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.flashcard_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for flashcard_decks
DO $$
BEGIN
    DROP POLICY IF EXISTS "Users can view own flashcard decks" ON public.flashcard_decks;
    DROP POLICY IF EXISTS "Users can insert own flashcard decks" ON public.flashcard_decks;
    DROP POLICY IF EXISTS "Users can update own flashcard decks" ON public.flashcard_decks;
    DROP POLICY IF EXISTS "Users can delete own flashcard decks" ON public.flashcard_decks;
END $$;

CREATE POLICY "Users can view own flashcard decks" 
ON public.flashcard_decks FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own flashcard decks" 
ON public.flashcard_decks FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own flashcard decks" 
ON public.flashcard_decks FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own flashcard decks" 
ON public.flashcard_decks FOR DELETE 
USING (auth.uid() = user_id);

-- 5. RLS Policies for flashcards
DO $$
BEGIN
    DROP POLICY IF EXISTS "Users can view own flashcards" ON public.flashcards;
    DROP POLICY IF EXISTS "Users can insert own flashcards" ON public.flashcards;
    DROP POLICY IF EXISTS "Users can update own flashcards" ON public.flashcards;
    DROP POLICY IF EXISTS "Users can delete own flashcards" ON public.flashcards;
END $$;

CREATE POLICY "Users can view own flashcards" 
ON public.flashcards FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own flashcards" 
ON public.flashcards FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own flashcards" 
ON public.flashcards FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own flashcards" 
ON public.flashcards FOR DELETE 
USING (auth.uid() = user_id);

-- 6. Indexes for snappy queries
CREATE INDEX IF NOT EXISTS idx_flashcard_decks_user_id ON public.flashcard_decks(user_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_deck_id ON public.flashcards(deck_id);
CREATE INDEX IF NOT EXISTS idx_flashcards_user_id ON public.flashcards(user_id);
