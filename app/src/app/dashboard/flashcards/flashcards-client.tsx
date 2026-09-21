'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Layers,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  CheckCircle,
  XCircle,
  Sparkles,
  Plus,
  Trash2,
  Shuffle,
  RotateCcw,
  BookOpen,
  Check,
  FileText,
  Loader2,
  Trophy,
  Filter,
  X,
  Keyboard,
} from 'lucide-react';
import {
  Flashcard,
  FlashcardDeck,
  fetchDeckWithCards,
  toggleCardMastered,
  deleteFlashcardDeck,
  resetDeckMastery,
} from '@/app/actions/flashcards';
import { logStudySession } from '@/app/actions/analytics';
import { DocumentRecord } from '@/lib/store/useDocumentStore';
import { NotebookSelect } from '@/components/ui/notebook-select';
import { cn } from '@/lib/utils';

interface FlashcardsClientProps {
  initialDecks: FlashcardDeck[];
  documents: DocumentRecord[];
}

export function FlashcardsClient({ initialDecks, documents }: FlashcardsClientProps) {
  const [decks, setDecks] = useState<FlashcardDeck[]>(initialDecks);
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(
    initialDecks.length > 0 ? initialDecks[0].id : null
  );
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoadingCards, setIsLoadingCards] = useState(false);
  const [filterUnmastered, setFilterUnmastered] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<number[]>([]);
  const [isSessionFinished, setIsSessionFinished] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);

  // New Set Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'document' | 'topic'>('document');
  const [selectedDocId, setSelectedDocId] = useState<string>(
    documents.length > 0 ? documents[0].id : ''
  );
  const [topicInput, setTopicInput] = useState('');
  const [cardCount, setCardCount] = useState(10);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Load cards when selected deck changes
  const loadDeckCards = useCallback(async (deckId: string) => {
    setIsLoadingCards(true);
    setIsFlipped(false);
    setCurrentCardIndex(0);
    setIsSessionFinished(false);
    setSessionStartTime(Date.now());
    try {
      const res = await fetchDeckWithCards(deckId);
      if (res.cards) {
        setCards(res.cards);
        setShuffledOrder(res.cards.map((_, i) => i));
      }
    } catch (err) {
      console.error('Failed to load deck cards:', err);
    } finally {
      setIsLoadingCards(false);
    }
  }, []);

  useEffect(() => {
    if (selectedDeckId) {
      loadDeckCards(selectedDeckId);
    } else {
      setCards([]);
    }
  }, [selectedDeckId, loadDeckCards]);

  // Active deck object
  const activeDeck = useMemo(() => {
    return decks.find((d) => d.id === selectedDeckId);
  }, [decks, selectedDeckId]);

  // Filtered / ordered cards to display
  const displayCards = useMemo(() => {
    let list = [...cards];
    if (filterUnmastered) {
      list = list.filter((c) => !c.is_mastered);
    }
    if (isShuffled && shuffledOrder.length === list.length) {
      return shuffledOrder.map((idx) => list[idx]).filter(Boolean);
    }
    return list;
  }, [cards, filterUnmastered, isShuffled, shuffledOrder]);

  const currentCard = displayCards[currentCardIndex];

  // Handle deck shuffle toggle
  const handleToggleShuffle = () => {
    if (!isShuffled) {
      const indices = Array.from({ length: displayCards.length }, (_, i) => i);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      setShuffledOrder(indices);
      setIsShuffled(true);
      setCurrentCardIndex(0);
      setIsFlipped(false);
    } else {
      setIsShuffled(false);
      setShuffledOrder(cards.map((_, i) => i));
      setCurrentCardIndex(0);
      setIsFlipped(false);
    }
  };

  // Next / Previous navigation
  const handleNextCard = useCallback(async () => {
    setIsFlipped(false);
    if (currentCardIndex < displayCards.length - 1) {
      setCurrentCardIndex((prev) => prev + 1);
    } else {
      setIsSessionFinished(true);
      if (sessionStartTime) {
        const durationSeconds = Math.round((Date.now() - sessionStartTime) / 1000);
        await logStudySession('flashcards', durationSeconds);
      }
    }
  }, [currentCardIndex, displayCards.length, sessionStartTime]);

  const handlePrevCard = useCallback(() => {
    setIsFlipped(false);
    if (currentCardIndex > 0) {
      setCurrentCardIndex((prev) => prev - 1);
      setIsSessionFinished(false);
    }
  }, [currentCardIndex]);

  // Toggle Mastered
  const handleMasteryToggle = async (cardId: string, isMastered: boolean) => {
    // Optimistic UI update
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, is_mastered: isMastered } : c))
    );

    // Update deck stats in sidebar
    setDecks((prev) =>
      prev.map((d) => {
        if (d.id === selectedDeckId) {
          const newMastered = isMastered
            ? (d.mastered_count || 0) + 1
            : Math.max(0, (d.mastered_count || 0) - 1);
          return { ...d, mastered_count: newMastered };
        }
        return d;
      })
    );

    try {
      await toggleCardMastered(cardId, isMastered);
    } catch (err) {
      console.error('Failed to update card mastery:', err);
    }

    // Advance to next card smoothly
    handleNextCard();
  };

  // Reset Deck Mastery
  const handleResetDeck = async (deckId: string) => {
    setCards((prev) => prev.map((c) => ({ ...c, is_mastered: false })));
    setDecks((prev) =>
      prev.map((d) => (d.id === deckId ? { ...d, mastered_count: 0 } : d))
    );
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setIsSessionFinished(false);
    await resetDeckMastery(deckId);
  };

  // Delete Deck
  const handleDeleteDeck = async (deckId: string) => {
    if (!confirm('Are you sure you want to delete this flashcard deck?')) return;
    const remaining = decks.filter((d) => d.id !== deckId);
    setDecks(remaining);
    if (selectedDeckId === deckId) {
      setSelectedDeckId(remaining.length > 0 ? remaining[0].id : null);
    }
    await deleteFlashcardDeck(deckId);
  };

  // Keyboard navigation shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextCard();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevCard();
      } else if (e.key === '1' || e.key === 'x' || e.key === 'X') {
        e.preventDefault();
        if (currentCard) handleMasteryToggle(currentCard.id, false);
      } else if (e.key === '2' || e.key === 'm' || e.key === 'M' || e.key === 'c') {
        e.preventDefault();
        if (currentCard) handleMasteryToggle(currentCard.id, true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNextCard, handlePrevCard, currentCard]);

  // Generate Deck via API
  const handleGenerateDeck = async () => {
    setIsGenerating(true);
    setGenerationError(null);

    try {
      const payload: any = {
        count: cardCount,
      };

      if (modalMode === 'document') {
        if (!selectedDocId) {
          setGenerationError('Please select a document.');
          setIsGenerating(false);
          return;
        }
        payload.documentId = selectedDocId;
      } else {
        if (!topicInput.trim()) {
          setGenerationError('Please enter a study topic.');
          setIsGenerating(false);
          return;
        }
        payload.topic = topicInput.trim();
      }

      const res = await fetch('/api/flashcards/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to generate flashcards');
      }

      const newDeck: FlashcardDeck = {
        ...data.deck,
        cards_count: data.cards?.length || 0,
        mastered_count: 0,
      };

      setDecks((prev) => [newDeck, ...prev]);
      setSelectedDeckId(newDeck.id);
      setIsModalOpen(false);
      setTopicInput('');
    } catch (err: any) {
      setGenerationError(err.message || 'An error occurred during generation.');
    } finally {
      setIsGenerating(false);
    }
  };

  const masteredCount = cards.filter((c) => c.is_mastered).length;
  const progressPercent =
    cards.length > 0 ? Math.round((masteredCount / cards.length) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-sans">Flashcards</h1>
          <p className="text-muted-foreground mt-1">
            Active recall & spaced repetition powered by your study notes.
          </p>
        </div>
        <Button
          onClick={() => {
            setGenerationError(null);
            setIsModalOpen(true);
          }}
          className="rounded-xl shadow-sm hover:shadow-md transition-all gap-2"
        >
          <Plus className="w-4 h-4" /> New Study Set
        </Button>
      </div>

      {decks.length === 0 ? (
        /* Empty State */
        <div className="border-2 border-dashed border-border rounded-2xl p-12 text-center max-w-xl mx-auto space-y-4 bg-card/50">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto shadow-sm">
            <Layers className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold font-sans">No flashcard decks yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Generate your first interactive flashcard deck from your uploaded study materials or any academic topic.
          </p>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="rounded-xl gap-2 mt-4"
          >
            <Sparkles className="w-4 h-4" /> Generate Flashcards with AI
          </Button>
        </div>
      ) : (
        /* Main Layout: Deck List Sidebar + Study Session */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Deck Sidebar */}
          <div className="col-span-1 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs uppercase tracking-widest text-muted-foreground">
                Your Sets ({decks.length})
              </h3>
            </div>

            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {decks.map((deck) => {
                const isSelected = deck.id === selectedDeckId;
                const total = deck.cards_count || 0;
                const mastered = deck.mastered_count || 0;
                const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;

                return (
                  <div
                    key={deck.id}
                    onClick={() => setSelectedDeckId(deck.id)}
                    className={cn(
                      'group relative p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2',
                      isSelected
                        ? 'bg-primary/5 border-primary shadow-xs ring-1 ring-primary/20'
                        : 'bg-card hover:bg-secondary/50 border-border'
                    )}
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="font-semibold text-sm line-clamp-1 pr-6">
                        {deck.title}
                      </h4>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDeck(deck.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive p-1 rounded transition-opacity"
                        title="Delete Deck"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {deck.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {deck.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                      <span>{total} cards</span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        {mastered}/{total} mastered ({pct}%)
                      </span>
                    </div>

                    {/* Mini progress bar */}
                    <div className="w-full bg-secondary rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Flashcard Viewer & Study Area */}
          <div className="col-span-1 lg:col-span-3 space-y-6">
            {isLoadingCards ? (
              <div className="bg-card border border-border p-16 rounded-2xl flex flex-col items-center justify-center space-y-4 min-h-[420px]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Loading study cards...</p>
              </div>
            ) : displayCards.length === 0 ? (
              <div className="bg-card border border-border p-12 rounded-2xl text-center space-y-3 min-h-[380px] flex flex-col items-center justify-center">
                <p className="text-muted-foreground">No cards match the current filter.</p>
                {filterUnmastered && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFilterUnmastered(false)}
                    className="rounded-lg gap-2"
                  >
                    Show All Cards ({cards.length})
                  </Button>
                )}
              </div>
            ) : isSessionFinished ? (
              /* Session Finished Completion View */
              <div className="bg-card border border-border p-10 rounded-2xl text-center space-y-6 shadow-sm min-h-[420px] flex flex-col items-center justify-center relative overflow-hidden">
                <div className="w-16 h-16 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center shadow-sm">
                  <Trophy className="w-8 h-8" />
                </div>
                <div className="space-y-2 max-w-md">
                  <h3 className="text-2xl font-bold font-sans">Deck Reviewed! 🎉</h3>
                  <p className="text-sm text-muted-foreground">
                    You reviewed all cards in <span className="font-semibold text-foreground">{activeDeck?.title}</span>.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
                  <div className="bg-secondary/40 p-4 rounded-xl border border-border">
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{masteredCount}</p>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mt-0.5">Mastered</p>
                  </div>
                  <div className="bg-secondary/40 p-4 rounded-xl border border-border">
                    <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{cards.length - masteredCount}</p>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mt-0.5">Need Review</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 justify-center pt-2">
                  <Button
                    onClick={() => {
                      setCurrentCardIndex(0);
                      setIsFlipped(false);
                      setIsSessionFinished(false);
                    }}
                    className="rounded-xl gap-2"
                  >
                    <RotateCcw className="w-4 h-4" /> Study Again
                  </Button>
                  {cards.length - masteredCount > 0 && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setFilterUnmastered(true);
                        setCurrentCardIndex(0);
                        setIsFlipped(false);
                        setIsSessionFinished(false);
                      }}
                      className="rounded-xl gap-2"
                    >
                      <Filter className="w-4 h-4" /> Study Unmastered ({cards.length - masteredCount})
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    onClick={() => {
                      if (selectedDeckId) handleResetDeck(selectedDeckId);
                    }}
                    className="rounded-xl gap-2 text-muted-foreground"
                  >
                    Reset Progress
                  </Button>
                </div>
              </div>
            ) : (
              /* Active 3D Flashcard Study Session */
              <div className="bg-card border border-border p-6 md:p-8 rounded-2xl flex flex-col items-center shadow-xs">
                {/* Top Control Bar */}
                <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="font-mono text-xs px-2.5 py-1">
                      Card {currentCardIndex + 1} / {displayCards.length}
                    </Badge>
                    {currentCard?.is_mastered && (
                      <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-xs gap-1">
                        <Check className="w-3 h-3" /> Mastered
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant={filterUnmastered ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => {
                        setFilterUnmastered(!filterUnmastered);
                        setCurrentCardIndex(0);
                        setIsFlipped(false);
                      }}
                      className="rounded-lg text-xs h-8 gap-1.5"
                    >
                      <Filter className="w-3.5 h-3.5" />
                      Unmastered Only
                    </Button>

                    <Button
                      variant={isShuffled ? 'secondary' : 'outline'}
                      size="sm"
                      onClick={handleToggleShuffle}
                      className="rounded-lg text-xs h-8 gap-1.5"
                      title="Shuffle cards"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      Shuffle
                    </Button>
                  </div>
                </div>

                {/* Progress bar across deck */}
                <div className="w-full mb-6">
                  <Progress value={((currentCardIndex + 1) / displayCards.length) * 100} className="h-1.5" />
                </div>

                {/* 3D Flip Card Container */}
                <div
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="w-full max-w-xl aspect-[3/2] min-h-[260px] perspective-1000 cursor-pointer select-none relative group"
                >
                  <div
                    className={cn(
                      'w-full h-full relative transform-style-3d transition-transform duration-500 rounded-2xl shadow-sm hover:shadow-md',
                      isFlipped ? 'rotate-y-180' : ''
                    )}
                  >
                    {/* Front Face: Question / Concept */}
                    <div className="absolute inset-0 w-full h-full bg-[#fefdfb] dark:bg-card border-2 border-border rounded-2xl p-8 flex flex-col justify-between items-center text-center backface-hidden overflow-hidden bg-ruled-paper/30">
                      {/* Notebook washi tape decoration */}
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4.5 washi-tape-amber rotate-[-1.5deg] rounded-xs" />

                      {/* Header pill */}
                      <div className="flex items-center gap-1.5 text-[11px] uppercase font-bold text-amber-800 dark:text-amber-400 tracking-wider pt-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>Question & Concept</span>
                      </div>

                      {/* Content */}
                      <div className="flex-1 flex items-center justify-center px-4">
                        <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground leading-relaxed">
                          {currentCard?.front}
                        </h3>
                      </div>

                      {/* Flip cue */}
                      <div className="text-xs text-muted-foreground flex items-center gap-1.5 font-sans font-medium">
                        <RotateCw className="w-3.5 h-3.5 text-primary" /> Click or press Space to flip
                      </div>
                    </div>

                    {/* Back Face: Answer / Explanation */}
                    <div className="absolute inset-0 w-full h-full bg-[#f8fbf9] dark:bg-emerald-950/20 border-2 border-emerald-500/30 dark:border-emerald-500/25 rounded-2xl p-8 flex flex-col justify-between items-center text-center rotate-y-180 backface-hidden overflow-hidden bg-ruled-paper/30">
                      {/* Notebook washi tape decoration */}
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4.5 washi-tape-emerald rotate-[1.5deg] rounded-xs" />

                      {/* Header pill */}
                      <div className="flex items-center gap-1.5 text-[11px] uppercase font-bold text-emerald-700 dark:text-emerald-400 tracking-wider pt-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Answer & Explanation</span>
                      </div>

                      {/* Content */}
                      <div className="flex-1 flex items-center justify-center px-4 overflow-y-auto">
                        <p className="text-base md:text-lg text-foreground/90 font-sans leading-relaxed">
                          {currentCard?.back}
                        </p>
                      </div>

                      {/* Next cue */}
                      <div className="text-xs text-muted-foreground flex items-center gap-1.5 font-sans font-medium">
                        <span>Mark Review (1) or Mastered (2)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Study Controls */}
                <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8 mt-8 w-full max-w-xl">
                  {/* Review Again Button */}
                  <Button
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (currentCard) handleMasteryToggle(currentCard.id, false);
                    }}
                    className="rounded-xl gap-2 border-destructive/30 hover:bg-destructive/10 text-destructive hover:text-destructive h-11 px-5 font-medium"
                    title="Mark for Review (Press 1)"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Review Again</span>
                  </Button>

                  {/* Nav Arrows & Flip */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrevCard();
                      }}
                      disabled={currentCardIndex === 0}
                      className="rounded-full w-10 h-10"
                      title="Previous Card (Left Arrow)"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </Button>

                    <Button
                      variant="secondary"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(!isFlipped);
                      }}
                      className="rounded-full w-10 h-10"
                      title="Flip Card (Space)"
                    >
                      <RotateCw className="w-4 h-4" />
                    </Button>

                    <Button
                      variant="outline"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNextCard();
                      }}
                      className="rounded-full w-10 h-10"
                      title="Next Card (Right Arrow)"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </div>

                  {/* Mastered Button */}
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (currentCard) handleMasteryToggle(currentCard.id, true);
                    }}
                    className="rounded-xl gap-2 bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-emerald-600 dark:hover:bg-emerald-700 h-11 px-5 font-medium shadow-xs"
                    title="Mark Mastered (Press 2)"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Mastered</span>
                  </Button>
                </div>

                {/* Keyboard Shortcuts Hint */}
                <div className="flex items-center gap-4 text-[11px] text-muted-foreground/70 mt-6 pt-4 border-t border-border/40 font-mono">
                  <span className="flex items-center gap-1">
                    <Keyboard className="w-3 h-3" /> Shortcuts:
                  </span>
                  <span>[Space] Flip</span>
                  <span>[← / →] Prev / Next</span>
                  <span>[1] Review</span>
                  <span>[2] Mastered</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Flashcard Set Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in-0 duration-150">
          <div className="bg-card border border-border rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-6 relative">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold font-sans">Generate Study Set</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  AI extracts key concepts and creates high-yield active recall flashcards.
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
                <XCircle className="w-4 h-4 shrink-0" />
                <span>{generationError}</span>
              </div>
            )}

            {/* Mode selection tabs */}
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

            {/* Input by mode */}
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
                  placeholder="e.g. Cellular Respiration, French Revolution, Data Structures..."
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  disabled={isGenerating}
                  className="w-full p-2.5 bg-secondary/50 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            )}

            {/* Number of cards selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Number of Cards
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[5, 10, 15, 20].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setCardCount(num)}
                    disabled={isGenerating}
                    className={cn(
                      'py-2 text-xs font-semibold rounded-xl border transition-all',
                      cardCount === num
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-secondary/50 border-border hover:bg-secondary text-foreground'
                    )}
                  >
                    {num} Cards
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
                onClick={handleGenerateDeck}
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
                    Generate Set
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
