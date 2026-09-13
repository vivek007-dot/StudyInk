import { Button } from "@/components/ui/button";
import { Plus, Search, MoreHorizontal, PenTool } from "lucide-react";

export default function NotesPage() {
  const notes = [
    { title: "Neuroscience Midterm Notes", preview: "The brain consists of...", date: "2h ago", color: "bg-yellow-100" },
    { title: "History Essay Ideas", preview: "Thesis: The industrial revolution...", date: "Yesterday", color: "bg-blue-100" },
    { title: "Spanish Vocab List", preview: "El perro - dog, La casa - house...", date: "3 days ago", color: "bg-green-100" },
    { title: "Calculus Formulas", preview: "Derivatives, integrals...", date: "Last week", color: "bg-pink-100" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12 flex h-[calc(100vh-80px-2rem)]">
      
      {/* Sidebar for Notes */}
      <div className="w-80 border-r border-border pr-6 flex flex-col h-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold font-sans">My Notes</h2>
          <Button size="icon" variant="ghost" className="rounded-full">
            <Plus className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search notes..." 
            className="w-full pl-10 pr-4 py-2 bg-secondary/50 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
          {notes.map((note, i) => (
            <div key={i} className={`p-4 rounded-xl border border-border/50 cursor-pointer transition-all ${i === 0 ? 'bg-card shadow-sm border-primary/30' : 'hover:bg-card hover:shadow-sm'}`}>
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-semibold text-sm line-clamp-1">{note.title}</h4>
                <span className="text-[10px] text-muted-foreground whitespace-nowrap ml-2">{note.date}</span>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">{note.preview}</p>
            </div>
          ))}
        </div>
      </div>
      
      {/* Editor Area */}
      <div className="flex-1 pl-6 flex flex-col h-full bg-card rounded-r-2xl relative">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <PenTool className="w-64 h-64" />
        </div>
        
        <div className="flex justify-between items-center mb-8 border-b border-border/50 pb-4">
          <input 
            type="text" 
            defaultValue="Neuroscience Midterm Notes"
            className="text-3xl font-bold font-serif bg-transparent outline-none w-full"
          />
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Saved just now</span>
            <Button variant="ghost" size="icon" className="rounded-full">
              <MoreHorizontal className="w-5 h-5" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto font-sans leading-relaxed text-foreground/90 space-y-4">
          <p>The human brain is a complex organ that controls thought, memory, emotion, touch, motor skills, vision, breathing, temperature, hunger, and every process that regulates our body. Together, the brain and spinal cord that extends from it make up the central nervous system, or CNS.</p>
          
          <h2 className="text-2xl font-bold font-serif mt-6 mb-2">Key Parts of the Brain</h2>
          
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Cerebrum:</strong> The largest part of the brain and is composed of right and left hemispheres. It performs higher functions like interpreting touch, vision and hearing, as well as speech, reasoning, emotions, learning, and fine control of movement.</li>
            <li><strong>Cerebellum:</strong> Located under the cerebrum. Its function is to coordinate muscle movements, maintain posture, and balance.</li>
            <li><strong>Brainstem:</strong> Acts as a relay center connecting the cerebrum and cerebellum to the spinal cord. It performs many automatic functions such as breathing, heart rate, body temperature, wake and sleep cycles, digestion, sneezing, coughing, vomiting, and swallowing.</li>
          </ul>
          
          <div className="bg-yellow-100/50 border-l-4 border-yellow-400 p-4 rounded-r-lg my-6 font-handwritten text-xl text-yellow-900">
            Note to self: Focus on the limbic system for the essay section!
          </div>
        </div>
      </div>
    </div>
  );
}
