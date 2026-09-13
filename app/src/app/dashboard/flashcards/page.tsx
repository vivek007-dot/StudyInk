import { Button } from "@/components/ui/button";
import { Layers, ChevronLeft, ChevronRight, RotateCw, CheckCircle, XCircle } from "lucide-react";

export default function FlashcardsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-sans">Flashcards</h1>
          <p className="text-muted-foreground mt-1">Review your generated study sets.</p>
        </div>
        <Button className="rounded-xl shadow-sm gap-2">
          <Layers className="w-4 h-4" /> New Set
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Sidebar / Set List */}
        <div className="col-span-1 space-y-4">
          <h3 className="font-bold text-sm uppercase tracking-widest text-muted-foreground mb-4">Your Sets</h3>
          
          <div className="space-y-2">
            <div className="p-3 bg-primary/10 border-l-4 border-primary rounded-r-lg cursor-pointer">
              <p className="font-semibold text-sm">Neuroscience 101</p>
              <p className="text-xs text-muted-foreground mt-1">24 cards</p>
            </div>
            <div className="p-3 hover:bg-secondary/50 border-l-4 border-transparent rounded-r-lg cursor-pointer transition-colors">
              <p className="font-semibold text-sm text-foreground/80">History 204 Midterm</p>
              <p className="text-xs text-muted-foreground mt-1">45 cards</p>
            </div>
            <div className="p-3 hover:bg-secondary/50 border-l-4 border-transparent rounded-r-lg cursor-pointer transition-colors">
              <p className="font-semibold text-sm text-foreground/80">Spanish Vocab Ch 3</p>
              <p className="text-xs text-muted-foreground mt-1">112 cards</p>
            </div>
          </div>
        </div>

        {/* Flashcard Viewer */}
        <div className="col-span-1 md:col-span-3">
          <div className="bg-secondary/20 border border-border p-8 rounded-2xl flex flex-col items-center">
            
            <div className="w-full flex justify-between items-center mb-6">
              <span className="text-sm font-bold text-muted-foreground font-mono">Card 12 / 24</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="rounded-full h-8">Options</Button>
              </div>
            </div>

            {/* The Card */}
            <div className="w-full max-w-lg aspect-[3/2] perspective-1000 cursor-pointer relative group">
              {/* Front */}
              <div className="w-full h-full bg-[#fdfbf7] border-2 border-border shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)] rounded-2xl p-8 flex flex-col justify-center items-center text-center transition-all group-hover:-translate-y-1 group-hover:shadow-[4px_8px_0px_0px_rgba(0,0,0,0.05)] relative overflow-hidden">
                {/* Lines pattern */}
                <div className="absolute inset-0 bg-ruled-paper opacity-50 pointer-events-none" />
                
                <h2 className="text-2xl font-bold font-serif relative z-10">What is Long-Term Potentiation (LTP)?</h2>
                
                <div className="absolute bottom-4 text-xs font-bold text-muted-foreground flex items-center gap-1">
                  <RotateCw className="w-3 h-3" /> Click to flip
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-6 mt-12">
              <Button variant="ghost" size="icon" className="w-12 h-12 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive">
                <XCircle className="w-8 h-8" strokeWidth={1.5} />
              </Button>
              
              <div className="flex gap-2">
                <Button variant="outline" size="icon" className="w-12 h-12 rounded-full">
                  <ChevronLeft className="w-6 h-6" />
                </Button>
                <Button variant="outline" size="icon" className="w-12 h-12 rounded-full">
                  <ChevronRight className="w-6 h-6" />
                </Button>
              </div>

              <Button variant="ghost" size="icon" className="w-12 h-12 rounded-full text-green-500 hover:bg-green-500/10 hover:text-green-600">
                <CheckCircle className="w-8 h-8" strokeWidth={1.5} />
              </Button>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
