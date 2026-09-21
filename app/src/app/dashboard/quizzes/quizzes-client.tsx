'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  HelpCircle,
  Play,
  FileText,
  CheckCircle2,
  XCircle,
  Sparkles,
  Plus,
  Trash2,
  RotateCcw,
  BookOpen,
  Check,
  Loader2,
  Trophy,
  ArrowRight,
  ArrowLeft,
  X,
  Keyboard,
  Award,
  Clock,
  Flame,
  AlertCircle
} from 'lucide-react';
import {
  QuizRecord,
  QuizQuestion,
  fetchQuizWithQuestions,
  recordQuizAttempt,
  deleteQuiz,
} from '@/app/actions/quizzes';
import { logStudySession } from '@/app/actions/analytics';
import { DocumentRecord } from '@/lib/store/useDocumentStore';
import { NotebookSelect } from '@/components/ui/notebook-select';
import { cn } from '@/lib/utils';

interface QuizzesClientProps {
  initialQuizzes: QuizRecord[];
  documents: DocumentRecord[];
}

export function QuizzesClient({ initialQuizzes, documents }: QuizzesClientProps) {
  const [quizzes, setQuizzes] = useState<QuizRecord[]>(initialQuizzes);
  const [viewMode, setViewMode] = useState<'library' | 'taking' | 'results'>('library');

  // Active Quiz State
  const [activeQuiz, setActiveQuiz] = useState<QuizRecord | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [quizScore, setQuizScore] = useState<{ score: number; total: number; percentage: number } | null>(null);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);

  // New Quiz Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'document' | 'topic'>('document');
  const [selectedDocId, setSelectedDocId] = useState<string>(
    documents.length > 0 ? documents[0].id : ''
  );
  const [topicInput, setTopicInput] = useState('');
  const [questionCount, setQuestionCount] = useState(5);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Start taking a quiz
  const handleStartQuiz = async (quiz: QuizRecord) => {
    setIsLoadingQuiz(true);
    setActiveQuiz(quiz);
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setQuizScore(null);
    setSessionStartTime(Date.now());

    try {
      const res = await fetchQuizWithQuestions(quiz.id);
      if (res.questions && res.questions.length > 0) {
        setActiveQuestions(res.questions);
        setViewMode('taking');
      } else {
        alert('This quiz does not have any questions yet.');
      }
    } catch (err) {
      console.error('Failed to load quiz questions:', err);
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  // Select an option for the current question
  const handleSelectOption = (optionIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: optionIndex,
    }));
  };

  // Submit and grade the quiz
  const handleSubmitQuiz = async () => {
    if (!activeQuiz || activeQuestions.length === 0) return;

    let score = 0;
    activeQuestions.forEach((q, idx) => {
      const selected = selectedAnswers[idx];
      if (selected !== undefined && selected === q.correct_index) {
        score += 1;
      }
    });

    const total = activeQuestions.length;
    const percentage = Math.round((score / total) * 100);
    setQuizScore({ score, total, percentage });

    // Update local quiz stats in library list
    setQuizzes((prev) =>
      prev.map((q) =>
        q.id === activeQuiz.id
          ? {
              ...q,
              latest_score: score,
              latest_total: total,
              attempts_count: (q.attempts_count || 0) + 1,
            }
          : q
      )
    );

    // Save attempt to Supabase
    try {
      const answersMap: Record<string, number> = {};
      Object.entries(selectedAnswers).forEach(([k, v]) => {
        answersMap[k] = v;
      });
      await recordQuizAttempt(activeQuiz.id, score, total, answersMap);

      if (sessionStartTime) {
        const durationSeconds = Math.round((Date.now() - sessionStartTime) / 1000);
        await logStudySession('quiz', durationSeconds);
      }
    } catch (err) {
      console.error('Failed to record quiz attempt:', err);
    }

    setViewMode('results');
  };

  // Delete Quiz
  const handleDeleteQuiz = async (quizId: string) => {
    if (!confirm('Are you sure you want to delete this practice quiz?')) return;
    setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
    await deleteQuiz(quizId);
  };

  // Generate Quiz via AI Endpoint
  const handleGenerateQuiz = async () => {
    setIsGenerating(true);
    setGenerationError(null);

    try {
      const payload: any = {
        count: questionCount,
        difficulty,
      };

      if (modalMode === 'document') {
        if (!selectedDocId) {
          setGenerationError('Please select a study material.');
          setIsGenerating(false);
          return;
        }
        payload.documentId = selectedDocId;
      } else {
        if (!topicInput.trim()) {
          setGenerationError('Please enter a study topic or chapter name.');
          setIsGenerating(false);
          return;
        }
        payload.topic = topicInput.trim();
      }

      const res = await fetch('/api/quizzes/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to generate practice quiz');
      }

      const newQuiz: QuizRecord = {
        ...data.quiz,
        questions_count: data.questions?.length || 0,
        latest_score: null,
        latest_total: null,
        attempts_count: 0,
      };

      setQuizzes((prev) => [newQuiz, ...prev]);
      setIsModalOpen(false);
      setTopicInput('');

      // Directly start the newly generated quiz!
      setActiveQuiz(newQuiz);
      setActiveQuestions(data.questions || []);
      setSelectedAnswers({});
      setCurrentQuestionIndex(0);
      setQuizScore(null);
      setViewMode('taking');

    } catch (err: any) {
      setGenerationError(err.message || 'An unexpected error occurred during quiz generation.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Keyboard navigation during quiz
  useEffect(() => {
    if (viewMode !== 'taking' || activeQuestions.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === '1' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        handleSelectOption(0);
      } else if (e.key === '2' || e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        handleSelectOption(1);
      } else if (e.key === '3' || e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        handleSelectOption(2);
      } else if (e.key === '4' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        handleSelectOption(3);
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        if (currentQuestionIndex < activeQuestions.length - 1) {
          setCurrentQuestionIndex((prev) => prev + 1);
        } else {
          handleSubmitQuiz();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (currentQuestionIndex > 0) {
          setCurrentQuestionIndex((prev) => prev - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, activeQuestions, currentQuestionIndex, selectedAnswers]);

  const currentQuestion = activeQuestions[currentQuestionIndex];
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="space-y-8">
      {/* ========================================================
          VIEW 1: QUIZ LIBRARY GRID
         ======================================================== */}
      {viewMode === 'library' && (
        <>
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold font-sans">Practice Quizzes</h1>
              <p className="text-muted-foreground mt-1">
                Test your active recall with AI-generated multiple-choice questions grounded in your notes.
              </p>
            </div>
            <Button
              onClick={() => {
                setGenerationError(null);
                setIsModalOpen(true);
              }}
              className="rounded-xl shadow-sm hover:shadow-md transition-all gap-2"
            >
              <Plus className="w-4 h-4" /> Generate Practice Quiz
            </Button>
          </div>

          {quizzes.length === 0 ? (
            /* Empty State */
            <div className="border-2 border-dashed border-border rounded-2xl p-12 text-center max-w-xl mx-auto space-y-4 bg-card/50">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                <HelpCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold font-sans">No quizzes generated yet</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Turn your uploaded study materials into realistic multiple-choice practice exams with detailed explanations.
              </p>
              <Button
                onClick={() => setIsModalOpen(true)}
                className="rounded-xl gap-2 mt-4"
              >
                <Sparkles className="w-4 h-4" /> Generate Practice Quiz with AI
              </Button>
            </div>
          ) : (
            /* Quizzes Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {quizzes.map((quiz) => {
                const hasTaken = quiz.latest_score !== null && quiz.latest_total !== null;
                const scorePct = hasTaken
                  ? Math.round((quiz.latest_score! / quiz.latest_total!) * 100)
                  : null;

                const getDiffBadge = () => {
                  switch (quiz.difficulty) {
                    case 'easy':
                      return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-[10px]">Easy</Badge>;
                    case 'hard':
                      return <Badge variant="outline" className="bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30 text-[10px]">Hard</Badge>;
                    default:
                      return <Badge variant="outline" className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 text-[10px]">Medium</Badge>;
                  }
                };

                return (
                  <div
                    key={quiz.id}
                    className="bg-card border border-border/80 rounded-2xl p-6 shadow-xs hover:shadow-md hover:border-primary/40 transition-all relative overflow-hidden flex flex-col justify-between group"
                  >
                    {/* Washi Tape Header Decoration */}
                    <div className="absolute -top-2.5 left-8 w-16 h-4.5 washi-tape-amber rotate-[-2deg] rounded-xs" />

                    <div className="pt-2">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        {getDiffBadge()}
                        <button
                          onClick={() => handleDeleteQuiz(quiz.id)}
                          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive p-1 rounded transition-opacity"
                          title="Delete Quiz"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h3 className="font-bold text-lg font-sans text-foreground line-clamp-1 mb-1">
                        {quiz.title}
                      </h3>

                      {quiz.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mb-4">
                          {quiz.description}
                        </p>
                      )}

                      <div className="space-y-2 py-3 border-y border-border/50 text-xs">
                        <div className="flex justify-between items-center text-muted-foreground">
                          <span>Questions</span>
                          <span className="font-mono font-semibold text-foreground">{quiz.questions_count || 0} Questions</span>
                        </div>

                        <div className="flex justify-between items-center text-muted-foreground">
                          <span>Latest Score</span>
                          {hasTaken ? (
                            <span className={cn(
                              'font-bold font-mono',
                              scorePct! >= 70 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                            )}>
                              {quiz.latest_score} / {quiz.latest_total} ({scorePct}%)
                            </span>
                          ) : (
                            <span className="italic text-muted-foreground/70">Not taken yet</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="pt-5 flex gap-2">
                      <Button
                        onClick={() => handleStartQuiz(quiz)}
                        className="w-full rounded-xl gap-2 shadow-xs"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>{hasTaken ? 'Retake Quiz' : 'Take Practice Quiz'}</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ========================================================
          VIEW 2: LIVE QUIZ TAKING SESSION
         ======================================================== */}
      {viewMode === 'taking' && currentQuestion && (
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Top Header Bar */}
          <div className="flex justify-between items-center bg-card border border-border/80 rounded-2xl p-4 px-6 shadow-xs">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="font-mono text-xs px-3 py-1">
                Question {currentQuestionIndex + 1} of {activeQuestions.length}
              </Badge>
              <span className="text-xs font-semibold text-foreground/80 truncate max-w-[240px]">
                {activeQuiz?.title}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (confirm('Are you sure you want to exit the quiz?')) {
                    setViewMode('library');
                  }
                }}
                className="rounded-xl text-xs h-8 text-muted-foreground"
              >
                <X className="w-4 h-4 mr-1" /> Exit
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full">
            <Progress
              value={((currentQuestionIndex + 1) / activeQuestions.length) * 100}
              className="h-2"
            />
          </div>

          {/* Question Card on Ruled Notebook Paper */}
          <div className="bg-card border-2 border-border rounded-2xl p-6 sm:p-8 shadow-xs relative overflow-hidden bg-ruled-paper/20 space-y-6">
            {/* Washi tape pin */}
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4.5 washi-tape-rose rotate-[-1deg] rounded-xs" />

            <div className="pt-2">
              <span className="text-[11px] uppercase font-bold text-primary tracking-wider flex items-center gap-1.5 mb-2">
                <HelpCircle className="w-3.5 h-3.5" /> Multiple Choice Question
              </span>
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-foreground leading-relaxed">
                {currentQuestion.question}
              </h2>
            </div>

            {/* 4 Interactive Options */}
            <div className="space-y-3 pt-2">
              {currentQuestion.options.map((option, optIdx) => {
                const isSelected = selectedAnswers[currentQuestionIndex] === optIdx;
                const letter = String.fromCharCode(65 + optIdx); // A, B, C, D

                return (
                  <div
                    key={optIdx}
                    onClick={() => handleSelectOption(optIdx)}
                    className={cn(
                      'p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between group select-none',
                      isSelected
                        ? 'bg-primary/10 border-primary shadow-xs ring-1 ring-primary/20 text-foreground'
                        : 'bg-card/90 hover:bg-secondary/60 border-border/80 text-foreground/90'
                    )}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={cn(
                          'w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-bold font-mono transition-colors shadow-2xs',
                          isSelected
                            ? 'bg-primary border-primary text-primary-foreground'
                            : 'bg-secondary border-border text-muted-foreground group-hover:text-foreground'
                        )}
                      >
                        {letter}
                      </div>
                      <span className={cn('text-sm leading-relaxed', isSelected ? 'font-semibold text-foreground' : '')}>
                        {option}
                      </span>
                    </div>

                    {isSelected && (
                      <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Action Navigation */}
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentQuestionIndex === 0}
              className="rounded-xl gap-2 h-11 px-5"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </Button>

            <div className="text-xs text-muted-foreground font-mono hidden sm:block">
              {answeredCount} of {activeQuestions.length} answered
            </div>

            {currentQuestionIndex < activeQuestions.length - 1 ? (
              <Button
                onClick={() => setCurrentQuestionIndex((prev) => prev + 1)}
                className="rounded-xl gap-2 h-11 px-6 shadow-xs"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmitQuiz}
                className="rounded-xl gap-2 h-11 px-6 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
              >
                <Check className="w-4 h-4" />
                <span>Submit & Grade Quiz</span>
              </Button>
            )}
          </div>

          {/* Keyboard hint */}
          <div className="flex items-center justify-center gap-4 text-[11px] text-muted-foreground/70 pt-2 font-mono">
            <span className="flex items-center gap-1">
              <Keyboard className="w-3 h-3" /> Shortcuts:
            </span>
            <span>[1-4 / A-D] Select Option</span>
            <span>[← / →] Prev / Next</span>
            <span>[Enter] Next / Submit</span>
          </div>
        </div>
      )}

      {/* ========================================================
          VIEW 3: QUIZ RESULTS & SCORECARD REVIEW
         ======================================================== */}
      {viewMode === 'results' && quizScore && activeQuiz && (
        <div className="max-w-3xl mx-auto space-y-8 pb-12">
          {/* Scorecard Hero Box */}
          <div className="bg-card border-2 border-border rounded-2xl p-8 text-center space-y-6 shadow-sm relative overflow-hidden bg-ruled-paper/20">
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4.5 washi-tape-emerald rotate-[1deg] rounded-xs" />

            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <Trophy className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl font-bold font-sans text-foreground">
                {quizScore.percentage >= 80 ? 'Outstanding Mastery! 🎉' : quizScore.percentage >= 60 ? 'Good Effort! 📚' : 'Review Needed ✍️'}
              </h2>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Completed practice quiz for <span className="font-semibold text-foreground">{activeQuiz.title}</span>.
              </p>
            </div>

            {/* Score Metrics */}
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
              <div className="bg-secondary/50 p-4 rounded-xl border border-border">
                <p className="text-3xl font-bold font-sans text-primary">{quizScore.score}</p>
                <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground mt-1">Correct</p>
              </div>

              <div className="bg-secondary/50 p-4 rounded-xl border border-border">
                <p className="text-3xl font-bold font-sans text-foreground">{quizScore.total - quizScore.score}</p>
                <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground mt-1">Incorrect</p>
              </div>

              <div className="bg-secondary/50 p-4 rounded-xl border border-border">
                <p className="text-3xl font-bold font-sans text-emerald-600 dark:text-emerald-400">{quizScore.percentage}%</p>
                <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground mt-1">Score</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 justify-center pt-2">
              <Button
                onClick={() => handleStartQuiz(activeQuiz)}
                className="rounded-xl gap-2"
              >
                <RotateCcw className="w-4 h-4" /> Retake Quiz
              </Button>
              <Button
                variant="outline"
                onClick={() => setViewMode('library')}
                className="rounded-xl gap-2"
              >
                Back to All Quizzes
              </Button>
            </div>
          </div>

          {/* Question-by-Question Detailed Review with Explanations */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold font-sans text-foreground flex items-center gap-2">
              <span>Question Review & Explanations</span>
              <span className="text-xs text-muted-foreground font-normal font-mono">
                ({quizScore.score}/{quizScore.total} Correct)
              </span>
            </h3>

            <div className="space-y-6">
              {activeQuestions.map((q, qIdx) => {
                const userSelected = selectedAnswers[qIdx];
                const isCorrect = userSelected === q.correct_index;

                return (
                  <div
                    key={q.id}
                    className={cn(
                      'bg-card border-2 rounded-2xl p-6 shadow-xs space-y-4',
                      isCorrect ? 'border-emerald-500/30' : 'border-rose-500/30'
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-md bg-secondary text-foreground">
                          Q{qIdx + 1}
                        </span>
                        {isCorrect ? (
                          <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-[10px] gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Correct
                          </Badge>
                        ) : (
                          <Badge className="bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30 text-[10px] gap-1">
                            <XCircle className="w-3 h-3" /> Incorrect
                          </Badge>
                        )}
                      </div>
                    </div>

                    <h4 className="text-base font-bold font-serif text-foreground leading-relaxed">
                      {q.question}
                    </h4>

                    {/* Options list showing user choice & correct answer */}
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isThisCorrect = optIdx === q.correct_index;
                        const isThisUserSelected = userSelected === optIdx;

                        return (
                          <div
                            key={optIdx}
                            className={cn(
                              'p-3 rounded-xl border text-xs flex items-center justify-between font-sans leading-relaxed',
                              isThisCorrect
                                ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-500/40 text-emerald-950 dark:text-emerald-200 font-semibold'
                                : isThisUserSelected && !isThisCorrect
                                ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-500/40 text-rose-950 dark:text-rose-200 line-through'
                                : 'bg-secondary/30 border-border/60 text-muted-foreground'
                            )}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono font-bold">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              <span>{opt}</span>
                            </div>

                            {isThisCorrect && (
                              <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                                <Check className="w-3 h-3" /> Correct Answer
                              </span>
                            )}
                            {isThisUserSelected && !isThisCorrect && (
                              <span className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400">
                                Your Choice
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Detailed Explanation Note */}
                    <div className="p-4 bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/40 rounded-xl space-y-1 shadow-2xs">
                      <div className="text-[11px] uppercase font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>Explanation</span>
                      </div>
                      <p className="text-xs text-foreground/85 dark:text-foreground/90 font-sans leading-relaxed">
                        {q.explanation}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: GENERATE PRACTICE QUIZ
         ======================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in-0 duration-150">
          <div className="bg-card border border-border rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-6 relative">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold font-sans text-foreground">Generate Practice Quiz</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  AI turns your study notes into multiple-choice questions with step-by-step explanations.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                disabled={isGenerating}
                className="text-muted-foreground hover:text-foreground p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {generationError && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{generationError}</span>
              </div>
            )}

            {/* Source Mode Tabs */}
            <div className="flex gap-2 p-1 bg-secondary rounded-xl">
              <button
                type="button"
                onClick={() => setModalMode('document')}
                className={cn(
                  'flex-1 py-2 text-xs font-semibold rounded-lg transition-all',
                  modalMode === 'document'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                From Uploaded Notes
              </button>
              <button
                type="button"
                onClick={() => setModalMode('topic')}
                className={cn(
                  'flex-1 py-2 text-xs font-semibold rounded-lg transition-all',
                  modalMode === 'topic'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                From Academic Topic
              </button>
            </div>

            {/* Input Selection */}
            {modalMode === 'document' ? (
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Select Study Material
                </label>
                {documents.length > 0 ? (
                  <NotebookSelect
                    value={selectedDocId}
                    onChange={setSelectedDocId}
                    disabled={isGenerating}
                    placeholder="Select a study document..."
                    options={documents.map((doc) => ({
                      value: doc.id,
                      label: doc.title || doc.file_name,
                      badge: doc.status,
                      badgeVariant: doc.status === 'ready' ? ('success' as const) : ('default' as const),
                    }))}
                  />
                ) : (
                  <p className="text-xs text-muted-foreground p-3 border border-dashed rounded-xl">
                    No documents uploaded yet. Switch to "From Academic Topic" or upload a file first.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Study Topic or Exam Chapter
                </label>
                <input
                  type="text"
                  placeholder="e.g. Cellular Respiration, French Revolution, Binary Search Trees..."
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  disabled={isGenerating}
                  className="w-full p-2.5 bg-secondary/50 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            )}

            {/* Number of Questions */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Number of Questions
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[5, 10, 15].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setQuestionCount(num)}
                    disabled={isGenerating}
                    className={cn(
                      'py-2 text-xs font-semibold rounded-xl border transition-all',
                      questionCount === num
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-secondary/50 border-border hover:bg-secondary text-foreground'
                    )}
                  >
                    {num} Questions
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty Level */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Difficulty Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: 'easy', label: 'Easy' },
                  { key: 'medium', label: 'Medium' },
                  { key: 'hard', label: 'Hard' },
                ].map((diff) => (
                  <button
                    key={diff.key}
                    type="button"
                    onClick={() => setDifficulty(diff.key as any)}
                    disabled={isGenerating}
                    className={cn(
                      'py-2 text-xs font-semibold rounded-xl border transition-all',
                      difficulty === diff.key
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-secondary/50 border-border hover:bg-secondary text-foreground'
                    )}
                  >
                    {diff.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                disabled={isGenerating}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                onClick={handleGenerateQuiz}
                disabled={isGenerating || (modalMode === 'document' && documents.length === 0)}
                className="rounded-xl gap-2 min-w-[140px]"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Quiz
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
