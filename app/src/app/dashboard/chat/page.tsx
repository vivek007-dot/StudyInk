import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Bot, User, Paperclip } from "lucide-react";

export default function ChatPage() {
  return (
    <div className="flex flex-col h-[calc(100vh-80px-2rem)] max-w-5xl mx-auto border border-border bg-card rounded-2xl overflow-hidden shadow-sm">
      
      {/* Chat Header */}
      <div className="p-4 border-b border-border bg-secondary/30 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-lg">AI Study Assistant</h2>
          <p className="text-xs text-muted-foreground">Ask questions about your uploaded materials</p>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-xs font-semibold px-2 py-1 bg-white border border-border rounded-md shadow-sm">
             Context: 3 Documents
           </span>
        </div>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[url('https://www.transparenttextures.com/patterns/notebook.png')]">
        {/* Assistant Message */}
        <div className="flex items-start gap-4 max-w-3xl">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
            <Bot className="w-5 h-5 text-primary" />
          </div>
          <div className="bg-white border border-border p-4 rounded-2xl rounded-tl-sm shadow-sm">
            <p className="text-sm">Hi Alex! I'm ready to help you study. I have access to your recent uploads including "Neuroscience 101" and "History 204 Midterm". What would you like to review?</p>
          </div>
        </div>

        {/* User Message */}
        <div className="flex items-start gap-4 max-w-3xl ml-auto flex-row-reverse">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0 border border-border">
            <User className="w-5 h-5 text-foreground/70" />
          </div>
          <div className="bg-primary/10 border border-primary/20 p-4 rounded-2xl rounded-tr-sm shadow-sm">
            <p className="text-sm">Can you explain the main causes of the French Revolution from my history notes?</p>
          </div>
        </div>
        
        {/* Assistant Message */}
        <div className="flex items-start gap-4 max-w-3xl">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border border-primary/30">
            <Bot className="w-5 h-5 text-primary" />
          </div>
          <div className="bg-white border border-border p-4 rounded-2xl rounded-tl-sm shadow-sm space-y-3">
            <p className="text-sm">Based on your "History 204 Midterm Review" document, here are the three main causes of the French Revolution:</p>
            <ul className="list-disc pl-5 text-sm space-y-1">
              <li><strong>Social Inequality:</strong> The estate system heavily burdened the Third Estate with taxes.</li>
              <li><strong>Economic Crisis:</strong> Massive national debt from wars and extravagant royal spending.</li>
              <li><strong>Enlightenment Ideas:</strong> New philosophies questioning absolute monarchy.</li>
            </ul>
            <div className="mt-2 pt-2 border-t border-dashed border-border flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Source:</span>
              <span className="text-[10px] font-mono bg-secondary px-1.5 py-0.5 rounded border border-border">History 204 Midterm Review - Page 3</span>
            </div>
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background border-t border-border">
        <div className="flex items-center gap-2 max-w-4xl mx-auto relative">
          <Button variant="ghost" size="icon" className="absolute left-1 text-muted-foreground rounded-full">
            <Paperclip className="w-4 h-4" />
          </Button>
          <Input 
            placeholder="Ask a question..." 
            className="w-full pl-10 pr-12 py-6 bg-secondary/30 border-2 focus-visible:ring-0 focus-visible:border-primary/50 rounded-xl"
          />
          <Button size="icon" className="absolute right-1 rounded-lg bg-primary hover:bg-primary/90 text-white">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
