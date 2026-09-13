import { Button } from "@/components/ui/button";
import { HelpCircle, Play, FileText, CheckCircle2 } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

export default function QuizzesPage() {
  const quizzes = [
    { title: "Neuroscience Midterm Prep", questions: 20, score: "85%", date: "Yesterday" },
    { title: "Cellular Respiration Basics", questions: 10, score: "90%", date: "3 days ago" },
    { title: "History 204: French Revolution", questions: 15, score: "60%", date: "Last week" },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-sans">Practice Quizzes</h1>
          <p className="text-muted-foreground mt-1">Test your knowledge with AI-generated questions.</p>
        </div>
        <Button className="rounded-xl shadow-sm gap-2">
          <HelpCircle className="w-4 h-4" /> Generate Quiz
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {quizzes.map((quiz, i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-6 hover:shadow-md transition-shadow relative overflow-hidden group">
            {/* Top decorative bar */}
            <div className={`absolute top-0 left-0 w-full h-2 ${i === 2 ? 'bg-destructive/40' : 'bg-primary/40'}`} />
            
            <h3 className="font-bold text-lg mb-4 mt-2 line-clamp-1">{quiz.title}</h3>
            
            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Questions</span>
                <span className="font-mono font-medium">{quiz.questions}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Last Score</span>
                <span className={`font-bold ${i === 2 ? 'text-destructive' : 'text-green-600'}`}>{quiz.score}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Taken</span>
                <span>{quiz.date}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button className="flex-1 rounded-xl" variant="outline">Review</Button>
              <Button className="flex-1 rounded-xl gap-2">
                <Play className="w-4 h-4" /> Retake
              </Button>
            </div>
          </div>
        ))}
      </div>
      
      {/* Sample Question View for mockup purposes */}
      <div className="mt-12 p-8 border-2 border-dashed border-border rounded-2xl bg-secondary/10">
        <div className="flex items-center gap-2 mb-6">
          <Badge>Preview: Active Quiz</Badge>
          <span className="text-sm font-bold text-muted-foreground">Question 3 of 10</span>
        </div>
        
        <h3 className="text-2xl font-bold font-serif mb-8 max-w-3xl">Which part of the neuron is primarily responsible for receiving signals from other neurons?</h3>
        
        <div className="space-y-3 max-w-2xl">
          {["Axon", "Dendrites", "Myelin Sheath", "Soma"].map((option, i) => (
            <div key={i} className={`p-4 border rounded-xl flex items-center justify-between cursor-pointer transition-colors ${i === 1 ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-secondary/50'}`}>
              <div className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold ${i === 1 ? 'border-primary bg-primary text-white' : 'border-border'}`}>
                  {String.fromCharCode(65 + i)}
                </div>
                <span className={i === 1 ? 'font-medium' : ''}>{option}</span>
              </div>
              {i === 1 && <CheckCircle2 className="w-5 h-5 text-primary" />}
            </div>
          ))}
        </div>
        
        <div className="mt-8 flex justify-end">
          <Button className="rounded-xl px-8">Next Question</Button>
        </div>
      </div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-secondary text-secondary-foreground">{children}</span>
}
