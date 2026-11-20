import { FileCard } from "@/components/ui/file-card";
import { Button } from "@/components/ui/button";
import { Upload, MessageSquare, Layers, HelpCircle, BookOpen, Flame, CheckCircle2 } from "lucide-react";
import { SketchDivider } from "@/components/ui/sketch-divider";
import { EmptyState } from "@/components/ui/empty-state";
import { createClient } from "@/lib/supabase/server";
import { fetchDocuments } from "@/app/actions/documents";
import { fetchFlashcardDecks } from "@/app/actions/flashcards";
import { getAnalyticsDashboardData } from "@/app/actions/analytics";
import Link from "next/link";

function getFileType(fileType: string, fileName: string) {
  if (fileType.includes('pdf')) return 'pdf';
  if (fileType.includes('word') || fileName.endsWith('.docx')) return 'docx';
  if (fileType.includes('presentation') || fileName.endsWith('.pptx')) return 'pptx';
  return 'txt';
}

function formatBytes(bytes: number) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const firstName = user?.user_metadata?.first_name || "Scholar";

  const [docsResult, decksResult, analyticsResult] = await Promise.all([
    fetchDocuments(),
    fetchFlashcardDecks(),
    getAnalyticsDashboardData()
  ]);

  const analytics = analyticsResult.error ? { currentStreak: 0, quizAvgScore: '0%' } : analyticsResult;

  const recentDocs = (docsResult.documents || []).slice(0, 4);
  const decks = decksResult.decks || [];
  const totalCards = decks.reduce((acc, d) => acc + (d.cards_count || 0), 0);
  const totalMastered = decks.reduce((acc, d) => acc + (d.mastered_count || 0), 0);

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-16">
      {/* Greeting & Quick Action Header */}
      <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-end">
        <div>
          <div className="flex items-center gap-2 mb-1.5 text-primary">
            <span className="font-handwritten text-2xl -rotate-2">✨ Welcome back,</span>
          </div>
          <h1 className="text-4xl font-bold font-sans tracking-tight text-foreground">
            {firstName}&apos;s Study Desk
          </h1>
          <p className="text-muted-foreground font-serif italic text-base mt-1">
            &ldquo;Small daily habits compound into profound academic mastery.&rdquo;
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Link href="/dashboard/chat">
            <Button className="rounded-xl shadow-xs hover:shadow-sm transition-all gap-2" variant="outline">
              <MessageSquare className="w-4 h-4 text-primary" /> Ask AI Tutor
            </Button>
          </Link>
          <Link href="/dashboard/documents/upload">
            <Button className="rounded-xl shadow-xs hover:shadow-sm transition-all gap-2">
              <Upload className="w-4 h-4" /> Upload Notes
            </Button>
          </Link>
        </div>
      </div>

      <SketchDivider className="opacity-80" />

      {/* Cozy Desk Planner Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Desk Notes Overview Card */}
        <div className="bg-card border border-border/80 rounded-2xl p-6 shadow-xs relative overflow-hidden flex flex-col justify-between">
          {/* Subtle washi tape at top */}
          <div className="absolute -top-2.5 left-8 w-16 h-5 washi-tape-amber rotate-[-2deg] rounded-xs" />

          <div className="pt-2">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-primary" />
                Study Library
              </span>
              <span className="text-xs text-muted-foreground">{docsResult.documents?.length || 0} Total</span>
            </div>
            
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-4xl font-bold font-sans text-primary">
                {docsResult.documents?.filter(d => d.status === 'ready').length ?? 0}
              </span>
              <span className="text-sm text-muted-foreground">Ready Notes</span>
            </div>
            
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              All notes are indexed with semantic embeddings ready for active recall & chat.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
            <Link href="/dashboard/documents" className="text-primary hover:underline font-medium">
              Browse library →
            </Link>
          </div>
        </div>

        {/* Active Recall & Flashcard Mastery Widget */}
        <div className="bg-card border border-border/80 rounded-2xl p-6 shadow-xs relative overflow-hidden flex flex-col justify-between">
          {/* Translucent washi tape */}
          <div className="absolute -top-2.5 left-8 w-16 h-5 washi-tape-emerald rotate-[1.5deg] rounded-xs" />

          <div className="pt-2">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Active Recall
              </span>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{totalMastered}/{totalCards}</span>
            </div>
            
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-4xl font-bold font-sans text-emerald-600 dark:text-emerald-400">
                {totalCards > 0 ? Math.round((totalMastered / totalCards) * 100) : 0}%
              </span>
              <span className="text-sm text-muted-foreground">Mastery Rate</span>
            </div>
            
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              {decks.length} study decks created across your academic subjects.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs">
            <Link href="/dashboard/flashcards" className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium">
              Practice flashcards →
            </Link>
          </div>
        </div>

        {/* Pinned Yellow Sticky Note: Study Stats */}
        <div className="sticky-note-yellow rounded-2xl p-6 relative shadow-xs flex flex-col justify-between transform rotate-[-0.5deg]">
          {/* Tape */}
          <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-5 washi-tape-rose rotate-[2deg] rounded-xs" />

          <div className="pt-2">
            <div className="flex items-center gap-1.5 mb-2 text-amber-900/80 dark:text-amber-200 text-xs font-bold uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              <span>Your Progress</span>
            </div>
            
            <div className="space-y-3 mt-4">
               <div className="flex justify-between items-center bg-white/40 dark:bg-black/10 rounded-lg p-2.5">
                  <span className="text-sm font-medium text-amber-950/90 dark:text-amber-100 flex items-center gap-1.5"><Flame className="w-4 h-4 text-orange-500"/> Study Streak</span>
                  <span className="font-bold text-amber-900 dark:text-amber-200">{analytics.currentStreak} Days</span>
               </div>
               <div className="flex justify-between items-center bg-white/40 dark:bg-black/10 rounded-lg p-2.5">
                  <span className="text-sm font-medium text-amber-950/90 dark:text-amber-100 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500"/> Quiz Accuracy</span>
                  <span className="font-bold text-amber-900 dark:text-amber-200">{analytics.quizAvgScore}</span>
               </div>
            </div>
          </div>

          <div className="pt-4 mt-auto border-t border-amber-900/10 dark:border-amber-100/10 text-center">
            <Link href="/dashboard/analytics" className="text-xs text-amber-900/80 dark:text-amber-200/80 hover:underline font-medium inline-block pt-3">
               View full analytics →
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Actions / Study Journal Tools */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold font-sans flex items-center gap-2 text-foreground">
            <span className="text-primary font-handwritten text-3xl -rotate-6">↓</span> Study Journal Tools
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* AI Tutor Card */}
          <div className="col-span-1 md:col-span-2 bg-card border border-border/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between h-full hover:shadow-md hover:border-primary/40 transition-all relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full pointer-events-none" />

            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                  <MessageSquare className="w-3 h-3" />
                  AI Study Tutor
                </span>
              </div>
              <Link href="/dashboard/chat" className="group">
                <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors text-foreground">
                  Chat with your uploaded study materials →
                </h3>
              </Link>
              <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                Ask targeted academic questions, get complex theories broken down step-by-step, and receive grounded answers.
              </p>
            </div>
            
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href="/dashboard/chat">
                <Button size="sm" className="rounded-xl gap-1.5 text-xs h-8">
                  <MessageSquare className="w-3.5 h-3.5" /> Start Chat
                </Button>
              </Link>
              <Link href="/dashboard/flashcards">
                <Button size="sm" className="rounded-xl gap-1.5 text-xs h-8" variant="secondary">
                  <Layers className="w-3.5 h-3.5 text-primary" /> Flashcards
                </Button>
              </Link>
              <Link href="/dashboard/quizzes">
                <Button size="sm" className="rounded-xl gap-1.5 text-xs h-8" variant="secondary">
                  <HelpCircle className="w-3.5 h-3.5 text-primary" /> Practice Quiz
                </Button>
              </Link>
            </div>
          </div>

          {/* Upload Material Card */}
          <Link href="/dashboard/documents/upload">
            <div className="bg-secondary/40 border-2 border-dashed border-border rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-4 h-full hover:bg-secondary/70 hover:border-primary/40 transition-all cursor-pointer group shadow-2xs">
              <div className="w-12 h-12 bg-card rounded-2xl flex items-center justify-center border border-border shadow-xs group-hover:scale-108 transition-transform">
                <Upload className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-bold text-base text-foreground">Upload Study Material</h4>
                <p className="text-xs text-muted-foreground mt-1 max-w-[200px] leading-relaxed">
                  PDF, DOCX, PPTX, or TXT notes up to 10MB.
                </p>
              </div>
              <Button variant="outline" size="sm" className="rounded-xl text-xs h-8">
                Add Material
              </Button>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Documents Shelf */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold font-sans text-foreground">Recent Study Notes</h2>
            <span className="text-xs text-muted-foreground px-2 py-0.5 bg-secondary rounded-full">
              {docsResult.documents?.length || 0} Total
            </span>
          </div>
          <Link href="/dashboard/documents">
            <Button variant="link" className="text-primary hover:underline text-sm font-medium">
              Browse all library →
            </Button>
          </Link>
        </div>
        
        {recentDocs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {recentDocs.map((doc) => (
              <FileCard
                key={doc.id}
                title={doc.title}
                type={getFileType(doc.file_type, doc.file_name) as any}
                date={timeAgo(doc.created_at)}
                size={formatBytes(doc.file_size)}
                status={doc.status as any}
                summary={doc.summary}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={BookOpen}
            tapeColor="amber"
            title="Your study shelf is empty"
            description="Upload your first lecture notes, textbook PDF, or slides to unlock grounded AI tutoring, flashcards, and quizzes."
            studyTip="Drop any PDF, DOCX, or TXT file — StudyInk automatically summarizes and indexes it in seconds!"
            action={
              <Link href="/dashboard/documents/upload">
                <Button className="rounded-xl gap-2 shadow-xs">
                  <Upload className="w-4 h-4" /> Upload your first material
                </Button>
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
