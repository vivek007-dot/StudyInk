-- ==========================================================
-- Phase 10: Analytics & Streaks Schema for StudyInk
-- Run this in your Supabase SQL Editor:
-- ==========================================================

-- 1. Create study_sessions table
CREATE TABLE IF NOT EXISTS public.study_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    started_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    ended_at TIMESTAMPTZ,
    duration_seconds INT NOT NULL DEFAULT 0,
    activity_type TEXT NOT NULL, -- e.g. 'quiz', 'flashcards', 'notes'
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies for study_sessions
DO $$
BEGIN
    DROP POLICY IF EXISTS "Users can view own study_sessions" ON public.study_sessions;
    DROP POLICY IF EXISTS "Users can insert own study_sessions" ON public.study_sessions;
    DROP POLICY IF EXISTS "Users can update own study_sessions" ON public.study_sessions;
    DROP POLICY IF EXISTS "Users can delete own study_sessions" ON public.study_sessions;
END $$;

CREATE POLICY "Users can view own study_sessions" 
ON public.study_sessions FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own study_sessions" 
ON public.study_sessions FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own study_sessions" 
ON public.study_sessions FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own study_sessions" 
ON public.study_sessions FOR DELETE 
USING (auth.uid() = user_id);

-- 4. Indexes for fast aggregation
CREATE INDEX IF NOT EXISTS idx_study_sessions_user_id ON public.study_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_study_sessions_created_at ON public.study_sessions(created_at);
