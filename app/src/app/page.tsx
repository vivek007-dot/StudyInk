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
            <Link href="#features">
              <Button size="lg" variant="outline" className="rounded-xl px-8 h-14 text-base w-full sm:w-auto">
                See how it works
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
        
        {/* Mockup Image */}
        <div className="mt-20 relative mx-auto max-w-5xl">
          <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-[3rem]" />
          <div className="relative border-4 border-border/50 bg-white rounded-2xl shadow-2xl overflow-hidden aspect-[16/10]">
             {/* Mockup content placeholder */}
             <div className="w-full h-full bg-secondary/30 flex items-center justify-center text-muted-foreground font-handwritten text-3xl opacity-50">
               Dashboard Preview
             </div>
          </div>
        </div>
      </main>

    </div>
  );
}
