import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, BrainCircuit, Sparkles } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center">
      
      {/* Navbar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Image src="/logo.png" alt="StudyInk" width={120} height={40} className="w-28 h-auto" />
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">Log in</Link>
          <Link href="/signup">
            <Button className="rounded-xl shadow-sm">Get Started</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
        <div className="max-w-3xl mx-auto relative">
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" /> Study smarter, not harder
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold font-sans tracking-tight leading-tight mb-6 relative">
            Your notes, turned into <span className="text-primary font-handwritten font-normal text-6xl md:text-8xl italic inline-block -rotate-2 ml-2">knowledge</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto font-serif">
            StudyInk is a beautiful digital study journal with an AI assistant built right in. Upload your materials and automatically generate flashcards, quizzes, and summaries.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="rounded-xl px-8 h-14 text-base shadow-sm gap-2 w-full sm:w-auto">
                Start studying for free <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="rounded-xl px-8 h-14 text-base w-full sm:w-auto">
                Sign in
              </Button>
            </Link>
          </div>
          
          {/* Decorative sketches */}
          <div className="absolute top-10 -left-16 text-muted-foreground/20 -rotate-12 hidden md:block">
            <BookOpen className="w-16 h-16" strokeWidth={1} />
          </div>
          <div className="absolute top-20 -right-12 text-primary/20 rotate-12 hidden md:block">
            <BrainCircuit className="w-20 h-20" strokeWidth={1} />
          </div>
        </div>
        
        {/* Feature hints */}
        <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto text-center">
          {[
            { emoji: "📄", title: "Upload your notes", desc: "PDF, DOCX, PPTX or plain text — we handle it all." },
            { emoji: "🤖", title: "Ask anything", desc: "Get AI answers grounded in your own uploaded material." },
            { emoji: "🃏", title: "Test yourself", desc: "Auto-generated flashcards and quizzes from your content." },
          ].map((f) => (
            <div key={f.title} className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <div className="text-3xl mb-3">{f.emoji}</div>
              <h3 className="font-bold text-base mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

    </div>
  );
}
