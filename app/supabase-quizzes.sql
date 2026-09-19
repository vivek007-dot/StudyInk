-- ==========================================================
-- Phase 8: Practice Quizzes Schema for StudyInk
-- Run this in your Supabase SQL Editor:
-- ==========================================================

-- 1. Create quizzes table
CREATE TABLE IF NOT EXISTS public.quizzes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    document_id UUID REFERENCES public.documents(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    difficulty TEXT DEFAULT 'medium' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 2. Create quiz_questions table
CREATE TABLE IF NOT EXISTS public.quiz_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    options JSONB NOT NULL, -- Array of 4 strings e.g. ["A", "B", "C", "D"]
    correct_index INT NOT NULL, -- 0, 1, 2, or 3
    explanation TEXT NOT NULL,
    order_index INT DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. Create quiz_attempts table (tracks study scores & review history)
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    score INT NOT NULL,
    total_questions INT NOT NULL,
    selected_answers JSONB NOT NULL, -- e.g. {"0": 1, "1": 3}
    completed_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for quizzes
DO $$
BEGIN
    DROP POLICY IF EXISTS "Users can view own quizzes" ON public.quizzes;
    DROP POLICY IF EXISTS "Users can insert own quizzes" ON public.quizzes;
    DROP POLICY IF EXISTS "Users can update own quizzes" ON public.quizzes;
    DROP POLICY IF EXISTS "Users can delete own quizzes" ON public.quizzes;
END $$;

CREATE POLICY "Users can view own quizzes" 
ON public.quizzes FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own quizzes" 
ON public.quizzes FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own quizzes" 
ON public.quizzes FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own quizzes" 
ON public.quizzes FOR DELETE 
USING (auth.uid() = user_id);

-- 6. RLS Policies for quiz_questions
DO $$
BEGIN
    DROP POLICY IF EXISTS "Users can view own quiz_questions" ON public.quiz_questions;
    DROP POLICY IF EXISTS "Users can insert own quiz_questions" ON public.quiz_questions;
    DROP POLICY IF EXISTS "Users can update own quiz_questions" ON public.quiz_questions;
    DROP POLICY IF EXISTS "Users can delete own quiz_questions" ON public.quiz_questions;
END $$;

CREATE POLICY "Users can view own quiz_questions" 
ON public.quiz_questions FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own quiz_questions" 
ON public.quiz_questions FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own quiz_questions" 
ON public.quiz_questions FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own quiz_questions" 
ON public.quiz_questions FOR DELETE 
USING (auth.uid() = user_id);

-- 7. RLS Policies for quiz_attempts
DO $$
BEGIN
    DROP POLICY IF EXISTS "Users can view own quiz_attempts" ON public.quiz_attempts;
    DROP POLICY IF EXISTS "Users can insert own quiz_attempts" ON public.quiz_attempts;
    DROP POLICY IF EXISTS "Users can delete own quiz_attempts" ON public.quiz_attempts;
END $$;

CREATE POLICY "Users can view own quiz_attempts" 
ON public.quiz_attempts FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own quiz_attempts" 
ON public.quiz_attempts FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own quiz_attempts" 
ON public.quiz_attempts FOR DELETE 
USING (auth.uid() = user_id);

-- 8. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_quizzes_user_id ON public.quizzes(user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_questions_quiz_id ON public.quiz_questions(quiz_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz_id ON public.quiz_attempts(quiz_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_id ON public.quiz_attempts(user_id);
