'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  user_id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
  order_index: number;
  created_at: string;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  user_id: string;
  score: number;
  total_questions: number;
  selected_answers: Record<string, number>;
  completed_at: string;
}

export interface QuizRecord {
  id: string;
  user_id: string;
  document_id: string | null;
  title: string;
  description: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  created_at: string;
  updated_at: string;
  questions_count?: number;
  latest_score?: number | null;
  latest_total?: number | null;
  attempts_count?: number;
}

/**
 * Fetches all quizzes for the authenticated user, including question counts and latest scores.
 */
export async function fetchQuizzes() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Not authenticated', quizzes: [] };
  }

  const { data: quizzes, error: quizzesError } = await supabase
    .from('quizzes')
    .select('*')
    .order('created_at', { ascending: false });

  if (quizzesError) {
    console.error('Error fetching quizzes:', quizzesError);
    return { error: quizzesError.message, quizzes: [] };
  }

  // Fetch question counts
  const { data: questions } = await supabase
    .from('quiz_questions')
    .select('id, quiz_id');

  // Fetch latest attempts
  const { data: attempts } = await supabase
    .from('quiz_attempts')
    .select('id, quiz_id, score, total_questions, completed_at')
    .order('completed_at', { ascending: false });

  const enrichedQuizzes: QuizRecord[] = (quizzes || []).map(quiz => {
    const qList = (questions || []).filter(q => q.quiz_id === quiz.id);
    const quizAttempts = (attempts || []).filter(a => a.quiz_id === quiz.id);
    const latestAttempt = quizAttempts[0] || null;

    return {
      ...quiz,
      questions_count: qList.length,
      latest_score: latestAttempt ? latestAttempt.score : null,
      latest_total: latestAttempt ? latestAttempt.total_questions : null,
      attempts_count: quizAttempts.length,
    };
  });

  return { quizzes: enrichedQuizzes };
}

/**
 * Fetches a quiz by ID along with its questions and past attempts.
 */
export async function fetchQuizWithQuestions(quizId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const { data: quiz, error: quizError } = await supabase
    .from('quizzes')
    .select('*')
    .eq('id', quizId)
    .single();

  if (quizError || !quiz) {
    return { error: quizError?.message || 'Quiz not found' };
  }

  const { data: questions, error: questionsError } = await supabase
    .from('quiz_questions')
    .select('*')
    .eq('quiz_id', quizId)
    .order('order_index', { ascending: true });

  if (questionsError) {
    return { error: questionsError.message };
  }

  const { data: attempts } = await supabase
    .from('quiz_attempts')
    .select('*')
    .eq('quiz_id', quizId)
    .order('completed_at', { ascending: false });

  return {
    quiz,
    questions: questions || [],
    attempts: attempts || [],
  };
}

/**
 * Records a completed quiz attempt with score and answer breakdown.
 */
export async function recordQuizAttempt(
  quizId: string,
  score: number,
  totalQuestions: number,
  selectedAnswers: Record<string, number>
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const { data, error } = await supabase
    .from('quiz_attempts')
    .insert({
      quiz_id: quizId,
      user_id: user.id,
      score,
      total_questions: totalQuestions,
      selected_answers: selectedAnswers,
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving quiz attempt:', error);
    return { error: error.message };
  }

  revalidatePath('/dashboard/quizzes');
  return { success: true, attempt: data };
}

/**
 * Deletes a quiz and all associated questions & attempts (via cascade).
 */
export async function deleteQuiz(quizId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const { error } = await supabase
    .from('quizzes')
    .delete()
    .eq('id', quizId)
    .eq('user_id', user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/dashboard/quizzes');
  return { success: true };
}
