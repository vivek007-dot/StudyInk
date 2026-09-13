import { FileCard } from "@/components/ui/file-card";
import { Button } from "@/components/ui/button";
import { Upload, MessageSquare, Layers, HelpCircle } from "lucide-react";
import { SketchDivider } from "@/components/ui/sketch-divider";

export default function DashboardPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-12">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col md:flex-row gap-8 justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold font-sans tracking-tight mb-2">Welcome back, Alex!</h1>
          <p className="text-muted-foreground italic font-serif text-lg">
            "The beautiful thing about learning is that no one can take it away from you."
          </p>
        </div>
        
        <div className="flex gap-3">
          <Button className="rounded-xl shadow-sm hover:shadow-md transition-all gap-2" variant="outline">
            <MessageSquare className="w-4 h-4" /> Ask AI
          </Button>
          <Button className="rounded-xl shadow-sm hover:shadow-md transition-all gap-2">
            <Upload className="w-4 h-4" /> Upload Material
          </Button>
        </div>
      </div>

      <SketchDivider />

      {/* Stats & Streak Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="col-span-1 md:col-span-2 flex items-center justify-center p-8 bg-card border-2 border-dashed border-border rounded-2xl relative overflow-hidden">
          {/* Subtle background doodle */}
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <HelpCircle className="w-32 h-32" />
          </div>
          
          <div className="flex flex-col items-center">
            <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1">Quiz Accuracy</span>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-bold font-sans text-primary">84</span>
              <span className="text-xl font-handwritten text-muted-foreground">%</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">+2% from last week</p>
          </div>
        </div>

        <div className="col-span-1 md:col-span-2 flex items-center justify-center p-8 bg-[#fdf5b4] border border-border/20 rounded-2xl relative shadow-sm">
           {/* Tape */}
           <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-5 bg-white/40 border border-black/10 rotate-2 opacity-80" />
           
           <div className="flex flex-col items-center">
             <span className="text-3xl mb-2">🔥</span>
             <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-amber-900">14</span>
                <span className="font-handwritten text-xl text-amber-900/80">days</span>
             </div>
             <span className="text-[10px] font-bold text-amber-900/60 uppercase tracking-widest mt-1">Study Streak</span>
           </div>
        </div>
      </div>

      {/* Continue Studying */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold font-sans flex items-center gap-2">
            <span className="text-primary font-handwritten text-3xl -rotate-6">↓</span> Continue Studying
          </h2>
          <Button variant="link" className="text-muted-foreground">View all notes</Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Active Session Card */}
          <div className="col-span-1 md:col-span-2 bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <Badge variant="secondary" className="bg-primary/10 text-primary">Active Now</Badge>
                <span className="text-xs font-mono text-muted-foreground">01:24:05</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Neuroscience 101 - Synaptic Plasticity</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">
                Reviewing the mechanisms of LTP (Long-term potentiation) and its relation to memory formation in the hippocampus.
              </p>
            </div>
            
            <div className="mt-6 flex gap-3">
              <Button size="sm" className="rounded-lg gap-2" variant="secondary">
                <Layers className="w-4 h-4" /> Flashcards
              </Button>
              <Button size="sm" className="rounded-lg gap-2" variant="secondary">
                <HelpCircle className="w-4 h-4" /> Practice Quiz
              </Button>
            </div>
          </div>

          <div className="bg-secondary/40 border-2 border-dashed border-border rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-12 h-12 bg-background rounded-full flex items-center justify-center border border-border shadow-sm">
              <span className="text-xl">✨</span>
            </div>
            <div>
              <h4 className="font-semibold">Generate new study set</h4>
              <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">Let AI create flashcards and quizzes from your notes.</p>
            </div>
            <Button variant="outline" size="sm" className="mt-2 rounded-lg">Get Started</Button>
          </div>
        </div>
      </div>

      {/* Recent Documents */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold font-sans">Recent Documents</h2>
          <Button variant="link" className="text-muted-foreground">Browse all</Button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <FileCard title="Cellular Respiration" type="pdf" date="2h ago" size="1.2 MB" />
          <FileCard title="History 204 Midterm Review" type="docx" date="Yesterday" size="45 KB" />
          <FileCard title="Lecture 4 Slides" type="pptx" date="2 days ago" size="4.5 MB" />
          <FileCard title="Essay Draft V2" type="txt" date="1 week ago" size="12 KB" />
        </div>
      </div>
    </div>
  );
}

// Dummy badge since I haven't imported it from ui components in the dashboard yet.
function Badge({ children, className, variant }: { children: React.ReactNode, className?: string, variant?: string }) {
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className}`}>{children}</span>
}
