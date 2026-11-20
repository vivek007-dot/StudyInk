'use client';

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Search, PenTool, Trash2, Wand2, RefreshCw, Loader2, Save } from "lucide-react";
import { createNote, updateNote, deleteNote } from "@/app/actions/notes";
import { summarizeNoteText, rewriteNoteText } from "@/app/actions/ai-notes";
import { toast } from "sonner";

type Note = {
  id: string;
  title: string;
  content: string;
  preview: string;
  color: string;
  created_at: string;
  updated_at: string;
};

const NOTE_COLORS = ["bg-yellow-100", "bg-blue-100", "bg-green-100", "bg-pink-100", "bg-purple-100"];

export function NotesClient({ initialNotes }: { initialNotes: Note[] }) {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(notes[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Editor state
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load active note data when selection changes
  useEffect(() => {
    const activeNote = notes.find(n => n.id === activeNoteId);
    if (activeNote) {
      setTitle(activeNote.title);
      setContent(activeNote.content);
    } else {
      setTitle("");
      setContent("");
    }
  }, [activeNoteId, notes]);

  const activeNote = notes.find(n => n.id === activeNoteId);
  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    n.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateNote = async () => {
    setIsSaving(true);
    const randomColor = NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
    const { note, error } = await createNote({ color: randomColor });
    if (note && !error) {
      setNotes([note, ...notes]);
      setActiveNoteId(note.id);
    }
    setIsSaving(false);
  };

  const handleSaveNote = async () => {
    if (!activeNoteId) return;
    setIsSaving(true);
    const { note, error } = await updateNote(activeNoteId, { title, content });
    if (note && !error) {
      setNotes(notes.map(n => n.id === activeNoteId ? note : n));
    }
    setIsSaving(false);
  };

  const handleDeleteNote = async (id: string) => {
    if (!confirm("Are you sure you want to delete this note?")) return;
    const { success } = await deleteNote(id);
    if (success) {
      toast.success("Note deleted");
      const updatedNotes = notes.filter(n => n.id !== id);
      setNotes(updatedNotes);
      if (activeNoteId === id) {
        setActiveNoteId(updatedNotes[0]?.id || null);
      }
    }
  };

  const getSelectedText = () => {
    if (!textareaRef.current) return "";
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    return content.substring(start, end);
  };

  const handleAiAction = async (action: 'summarize' | 'rewrite') => {
    let textToProcess = '';
    
    if (action === 'summarize') {
      textToProcess = getSelectedText();
      if (!textToProcess) {
        toast.warning("Please select some text in your note first to summarize.");
        return;
      }
    } else if (action === 'rewrite') {
      textToProcess = content;
      if (!textToProcess.trim()) {
        toast.warning("Note is empty. Please write something before rewriting.");
        return;
      }
    }

    setIsAiLoading(true);
    const fn = action === 'summarize' ? summarizeNoteText : rewriteNoteText;
    const { result, error } = await fn(textToProcess);
    
    if (error) {
      toast.error(error);
    } else if (result) {
      if (action === 'summarize' && textareaRef.current) {
        // Replace selected text with result
        const start = textareaRef.current.selectionStart;
        const end = textareaRef.current.selectionEnd;
        const newContent = content.substring(0, start) + result + content.substring(end);
        setContent(newContent);
        toast.success("Summary inserted into note!");
      } else if (action === 'rewrite') {
        // Replace entire note with result
        setContent(result);
        toast.success("Note rewritten with AI!");
      }
    }
    setIsAiLoading(false);
  };

  // Debounced auto-save
  useEffect(() => {
    if (!activeNoteId) return;

    const timeoutId = setTimeout(() => {
      const currentNote = notes.find(n => n.id === activeNoteId);
      if (currentNote && (currentNote.title !== title || currentNote.content !== content)) {
        handleSaveNote();
      }
    }, 1500); // 1.5 seconds after user stops typing

    return () => clearTimeout(timeoutId);
  }, [title, content, activeNoteId, notes]);

  return (
    <div className="flex h-[calc(100vh-80px-2rem)]">
      
      {/* Sidebar */}
      <div className="w-80 border-r border-border pr-6 flex flex-col h-full">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold font-sans">My Notes</h2>
          <Button size="icon" variant="ghost" className="rounded-full" onClick={handleCreateNote} disabled={isSaving}>
            <Plus className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search notes..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-secondary/50 border border-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
          {notes.length === 0 ? (
            <div className="text-center p-6 border-2 border-dashed border-border/80 rounded-2xl bg-secondary/20 my-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 mx-auto flex items-center justify-center shadow-2xs">
                <PenTool className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-xs text-foreground">Your desk is clear</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Start jotting your study thoughts.</p>
              </div>
              <Button size="sm" onClick={handleCreateNote} className="h-8 text-xs rounded-lg gap-1.5 w-full shadow-2xs">
                <Plus className="w-3.5 h-3.5" /> Create First Note
              </Button>
            </div>
          ) : (
            filteredNotes.map((note) => (
              <div 
                key={note.id} 
                onClick={() => setActiveNoteId(note.id)}
                className={`p-4 rounded-xl border border-border/50 cursor-pointer transition-all ${
                  activeNoteId === note.id ? 'bg-card shadow-sm border-primary/30 ring-1 ring-primary/20' : 'hover:bg-card hover:shadow-sm'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-semibold text-sm line-clamp-1">{note.title || 'Untitled Note'}</h4>
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap ml-2" suppressHydrationWarning>
                    {new Date(note.updated_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {note.preview || 'No content yet...'}
                </p>
                <div className={`mt-3 h-1 w-8 rounded-full ${note.color}`} />
              </div>
            ))
          )}
        </div>
      </div>
      
      {/* Editor Area */}
      <div className="flex-1 px-8 py-6 flex flex-col h-full bg-card rounded-r-2xl relative">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <PenTool className="w-64 h-64" />
        </div>
        
        {activeNote ? (
          <>
            <div className="flex flex-col xl:flex-row xl:justify-between xl:items-center gap-4 mb-6 border-b border-border/50 pb-6 shrink-0 relative z-10">
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleSaveNote}
                placeholder="Note Title"
                className="text-4xl font-bold font-serif tracking-tight bg-transparent outline-none w-full min-w-0 text-foreground placeholder:text-muted-foreground/50 py-1"
              />
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleAiAction('summarize')} 
                  disabled={isAiLoading} 
                  className="h-9 gap-1.5 text-xs font-medium bg-amber-50/50 hover:bg-amber-100/50 border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:hover:bg-amber-900/30 dark:border-amber-900 dark:text-amber-300 transition-colors"
                >
                  {isAiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                  Summarize
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleAiAction('rewrite')} 
                  disabled={isAiLoading} 
                  className="h-9 gap-1.5 text-xs font-medium bg-purple-50/50 hover:bg-purple-100/50 border-purple-200 text-purple-800 dark:bg-purple-950/20 dark:hover:bg-purple-900/30 dark:border-purple-900 dark:text-purple-300 transition-colors"
                >
                  {isAiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                  Rewrite
                </Button>
                <span className="text-xs text-muted-foreground min-w-[60px] text-right ml-2 border-l border-border pl-4">
                  {isSaving ? 'Saving...' : 'Saved'}
                </span>
                <Button variant="ghost" size="icon" onClick={handleSaveNote} className="rounded-full shrink-0" disabled={isSaving} title="Save Note">
                  <Save className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDeleteNote(activeNote.id)} className="rounded-full shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10" title="Delete Note">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <textarea 
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onBlur={handleSaveNote}
              placeholder="Start typing your notes here..."
              className="flex-1 w-full bg-transparent resize-none outline-none font-sans text-lg leading-[1.8] text-foreground/80 pt-2 pb-8 pr-4 relative z-10"
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground flex-col gap-4 p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shadow-xs">
              <PenTool className="w-8 h-8 opacity-80" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-lg font-sans text-foreground">No Note Selected</h3>
              <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
                Pick a study note from the left shelf or start a new journal entry to write and brainstorm with AI.
              </p>
            </div>
            <Button onClick={handleCreateNote} className="rounded-xl gap-2 shadow-xs mt-2">
              <Plus className="w-4 h-4" /> Start a New Note
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
