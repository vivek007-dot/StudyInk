'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Send,
  Bot,
  User,
  Sparkles,
  BookOpen,
  Plus,
  Trash2,
  Copy,
  Check,
  Loader2,
  ChevronDown,
  FileText,
  HelpCircle,
  Lightbulb,
  GraduationCap,
  Square
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { DocumentRecord } from '@/lib/store/useDocumentStore';
import {
  ConversationRecord,
  createConversation,
  deleteConversation,
  fetchMessages,
} from '@/app/actions/chat';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ChatMessageItem {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: { documentTitle: string }[];
  suggestedQuestions?: string[];
  createdAt?: string;
  isStreaming?: boolean;
}

interface ChatClientProps {
  initialDocuments: DocumentRecord[];
  initialConversations: ConversationRecord[];
}

export function ChatClient({ initialDocuments, initialConversations }: ChatClientProps) {
  const [conversations, setConversations] = useState<ConversationRecord[]>(initialConversations);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    initialConversations[0]?.id || null
  );
  const [selectedDocId, setSelectedDocId] = useState<string>('all');
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Ready documents list
  const readyDocs = initialDocuments.filter(d => d.status === 'ready');
  const selectedDoc = readyDocs.find(d => d.id === selectedDocId);

  // Load messages when active conversation changes
  useEffect(() => {
    if (!activeConversationId) {
      setMessages([]);
      return;
    }

    let isMounted = true;
    fetchMessages(activeConversationId).then(res => {
      if (isMounted && res.messages && res.messages.length > 0) {
        setMessages(
          res.messages.map((m: { id: string; role: 'user' | 'assistant'; content: string; sources?: { documentTitle: string }[]; created_at: string }) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            sources: m.sources,
            createdAt: m.created_at,
          }))
        );
      }
    });

    return () => {
      isMounted = false;
    };
  }, [activeConversationId]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last && last.role === 'assistant' && last.isStreaming) {
          return [
            ...prev.slice(0, -1),
            { ...last, isStreaming: false }
          ];
        }
        return prev;
      });
    }
  };

  const handleNewChat = async () => {
    if (isLoading) handleStopGeneration();
    const docTitle = selectedDoc ? selectedDoc.title : 'General Study';
    const title = `${docTitle} (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
    
    const res = await createConversation(title, selectedDocId !== 'all' ? selectedDocId : null);
    if (res.conversation) {
      setConversations(prev => [res.conversation, ...prev]);
      setActiveConversationId(res.conversation.id);
      setMessages([]);
    } else {
      // Client-only session fallback
      const tempId = 'local_' + Date.now();
      setActiveConversationId(tempId);
      setMessages([]);
    }
  };

  const handleDeleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLoading && activeConversationId === id) handleStopGeneration();
    await deleteConversation(id);
    const updated = conversations.filter(c => c.id !== id);
    setConversations(updated);
    if (activeConversationId === id) {
      setActiveConversationId(updated[0]?.id || null);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isLoading) return;

    setInputMessage('');
    const userMsg: ChatMessageItem = { role: 'user', content: text };
    const placeholderAssistantMsg: ChatMessageItem = {
      role: 'assistant',
      content: '',
      sources: [],
      isStreaming: true,
    };

    setMessages(prev => [...prev, userMsg, placeholderAssistantMsg]);
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      let currentConvId = activeConversationId;
      if (!currentConvId) {
        const title = text.slice(0, 30) + '...';
        const newConvRes = await createConversation(title, selectedDocId !== 'all' ? selectedDocId : null);
        if (newConvRes.conversation) {
          setConversations(prev => [newConvRes.conversation, ...prev]);
          currentConvId = newConvRes.conversation.id;
          setActiveConversationId(currentConvId);
        }
      }

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          conversationId: currentConvId && !currentConvId.startsWith('local_') ? currentConvId : null,
          documentId: selectedDocId,
          history: messages.slice(-6).map(m => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok) {
        let errorNote = 'Failed to receive response from AI tutor';
        try {
          const errData = await res.json();
          if (errData.error) errorNote = errData.error;
        } catch {}

        setMessages(prev => {
          const rest = prev.slice(0, -1);
          return [
            ...rest,
            {
              role: 'assistant',
              content: `⚠️ **Study Note:** ${errorNote}`,
              suggestedQuestions: res.status === 429 ? [text] : undefined,
              isStreaming: false,
            }
          ];
        });
        return;
      }

      if (!res.body) {
        throw new Error('No response stream received from AI tutor.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6).trim();
            if (!jsonStr) continue;

            try {
              const event = JSON.parse(jsonStr);

              if (event.type === 'sources') {
                setMessages(prev => {
                  const last = prev[prev.length - 1];
                  if (last && last.role === 'assistant') {
                    return [
                      ...prev.slice(0, -1),
                      { ...last, sources: event.sources }
                    ];
                  }
                  return prev;
                });
              } else if (event.type === 'token') {
                setMessages(prev => {
                  const last = prev[prev.length - 1];
                  if (last && last.role === 'assistant') {
                    return [
                      ...prev.slice(0, -1),
                      { ...last, content: last.content + event.text }
                    ];
                  }
                  return prev;
                });
              } else if (event.type === 'done') {
                setMessages(prev => {
                  const last = prev[prev.length - 1];
                  if (last && last.role === 'assistant') {
                    return [
                      ...prev.slice(0, -1),
                      {
                        ...last,
                        content: event.fullContent || last.content,
                        sources: event.sources || last.sources,
                        suggestedQuestions: event.suggestedQuestions || [],
                        isStreaming: false,
                      }
                    ];
                  }
                  return prev;
                });
              } else if (event.type === 'error') {
                setMessages(prev => {
                  const last = prev[prev.length - 1];
                  if (last && last.role === 'assistant') {
                    return [
                      ...prev.slice(0, -1),
                      {
                        ...last,
                        content: last.content
                          ? `${last.content}\n\n⚠️ **Notice:** ${event.error}`
                          : `⚠️ **Study Note:** ${event.error}`,
                        isStreaming: false,
                      }
                    ];
                  }
                  return prev;
                });
              }
            } catch {
              // Ignore non-json lines
            }
          }
        }
      }

    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return; // Generation aborted by user
      }
      console.warn('Chat stream notice:', err);
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last && last.role === 'assistant') {
          return [
            ...prev.slice(0, -1),
            {
              ...last,
              content: last.content
                ? `${last.content}\n\n⚠️ **Notice:** Generation interrupted.`
                : `⚠️ **Study Note:** ${err.message || 'I had trouble connecting to the study engine. Please check your network or try again.'}`,
              isStreaming: false,
            }
          ];
        }
        return prev;
      });
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="flex h-[calc(100vh-80px-3rem)] max-w-7xl mx-auto border border-border bg-card rounded-2xl overflow-hidden shadow-sm">
      
      {/* Sidebar - Conversation History */}
      <div className="w-72 border-r border-border bg-secondary/10 hidden md:flex flex-col">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <GraduationCap className="w-4 h-4 text-primary" />
            <span>Study Sessions</span>
          </div>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={handleNewChat}
            className="h-8 px-2.5 rounded-lg text-xs gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            New
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {conversations.length > 0 ? (
            conversations.map(conv => (
              <div
                key={conv.id}
                onClick={() => setActiveConversationId(conv.id)}
                className={`group flex items-center justify-between px-3 py-2.5 rounded-xl text-xs cursor-pointer transition-all ${
                  activeConversationId === conv.id
                    ? 'bg-primary/10 text-primary font-medium shadow-xs border border-primary/20'
                    : 'text-muted-foreground hover:bg-secondary/40 hover:text-foreground'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{conv.title}</span>
                </div>
                <button
                  onClick={(e) => handleDeleteConversation(conv.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-opacity"
                  title="Delete chat"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-xs text-muted-foreground px-4">
              <p>No study sessions yet.</p>
              <p className="mt-1 text-[11px]">Ask a question to start your first session!</p>
            </div>
          )}
        </div>

        {/* Active Library Stats */}
        <div className="p-3 border-t border-border bg-secondary/20 text-[11px] text-muted-foreground flex items-center justify-between">
          <span>Ready Materials</span>
          <span className="font-semibold text-foreground">{readyDocs.length} Docs</span>
        </div>
      </div>

      {/* Main Chat Window */}
      <div className="flex-1 flex flex-col min-w-0 bg-background">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-border bg-card/60 backdrop-blur flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="truncate">
              <h2 className="font-bold text-sm truncate flex items-center gap-2">
                StudyInk AI Tutor
                <span className="text-[10px] bg-primary/15 text-primary px-2 py-0.5 rounded-full font-normal">
                  Grounded
                </span>
              </h2>
              <p className="text-xs text-muted-foreground truncate">
                {selectedDoc ? `Grounded in "${selectedDoc.title}"` : `Accessing all ${readyDocs.length} ready documents`}
              </p>
            </div>
          </div>

          {/* Document Filter Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger className="h-9 rounded-xl gap-2 text-xs font-medium max-w-[210px] truncate border border-[#E2D8C7] dark:border-[#383129] bg-[#FAF7EE] dark:bg-[#1E1B18] px-3 py-1.5 flex items-center shadow-xs hover:border-amber-700/40 dark:hover:border-amber-500/40 hover:bg-[#F7F2E6] dark:hover:bg-[#25211D] transition-colors">
                <BookOpen className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400 shrink-0" />
                <span className="truncate">
                  {selectedDoc ? selectedDoc.title : `All Materials (${readyDocs.length})`}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0 ml-auto" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuItem 
                  onClick={() => setSelectedDocId('all')}
                  className={`cursor-pointer ${selectedDocId === 'all' ? 'bg-amber-100/80 dark:bg-amber-950/70 font-semibold text-amber-950 dark:text-amber-100' : ''}`}
                >
                  <BookOpen className="w-3.5 h-3.5 mr-2 text-amber-800 dark:text-amber-400 shrink-0" />
                  <span className="truncate">All Ready Materials ({readyDocs.length})</span>
                  {selectedDocId === 'all' && <Check className="w-3.5 h-3.5 ml-auto text-amber-800 dark:text-amber-400 shrink-0" />}
                </DropdownMenuItem>
                {readyDocs.map(doc => (
                  <DropdownMenuItem
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`cursor-pointer truncate ${selectedDocId === doc.id ? 'bg-amber-100/80 dark:bg-amber-950/70 font-semibold text-amber-950 dark:text-amber-100' : ''}`}
                  >
                    <FileText className="w-3.5 h-3.5 mr-2 text-amber-800/70 dark:text-amber-400/70 shrink-0" />
                    <span className="truncate">{doc.title}</span>
                    {selectedDocId === doc.id && <Check className="w-3.5 h-3.5 ml-auto text-amber-800 dark:text-amber-400 shrink-0" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              size="sm"
              variant="ghost"
              onClick={handleNewChat}
              className="h-9 px-3 rounded-xl text-xs md:hidden"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Message Thread Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-dot-grid bg-background/50">
          
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto py-8 text-center space-y-6">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mx-auto border border-primary/20 shadow-xs">
                <Sparkles className="w-8 h-8" strokeWidth={1.8} />
              </div>
              <div>
                <h3 className="text-2xl font-bold font-sans text-foreground">What are we studying today?</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto leading-relaxed">
                  Ask me anything about your uploaded notes, request practice quizzes, or get complex concepts broken down with step-by-step clarity.
                </p>
              </div>

              {/* Quick Starter Prompts styled as colorful pinned sticky notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left pt-2">
                <button
                  onClick={() => handleSendMessage("Can you give me a clear summary of the core concepts in my uploaded notes?")}
                  className="p-4 rounded-xl border border-amber-200/80 dark:border-amber-800/40 bg-amber-50/70 dark:bg-amber-950/20 hover:shadow-xs transition-all text-left flex items-start gap-3 group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-8 h-8 bg-amber-200/40 dark:bg-amber-800/20 rounded-bl-xl pointer-events-none" />
                  <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <div>
                    <div className="text-xs font-bold text-amber-950 dark:text-amber-200">Summarize Core Concepts</div>
                    <div className="text-[11px] text-amber-900/70 dark:text-amber-300/70 mt-0.5 leading-snug">High-yield summary of key points and ideas</div>
                  </div>
                </button>

                <button
                  onClick={() => handleSendMessage("Quiz me with 3 practice questions based on this study material.")}
                  className="p-4 rounded-xl border border-blue-200/80 dark:border-blue-800/40 bg-blue-50/70 dark:bg-blue-950/20 hover:shadow-xs transition-all text-left flex items-start gap-3 group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-8 h-8 bg-blue-200/40 dark:bg-blue-800/20 rounded-bl-xl pointer-events-none" />
                  <HelpCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <div>
                    <div className="text-xs font-bold text-blue-950 dark:text-blue-200">Generate Practice Quiz</div>
                    <div className="text-[11px] text-blue-900/70 dark:text-blue-300/70 mt-0.5 leading-snug">Test your active recall with 3 questions</div>
                  </div>
                </button>

                <button
                  onClick={() => handleSendMessage("What are the most important terms and definitions I need to remember?")}
                  className="p-4 rounded-xl border border-emerald-200/80 dark:border-emerald-800/40 bg-emerald-50/70 dark:bg-emerald-950/20 hover:shadow-xs transition-all text-left flex items-start gap-3 group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-8 h-8 bg-emerald-200/40 dark:bg-emerald-800/20 rounded-bl-xl pointer-events-none" />
                  <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <div>
                    <div className="text-xs font-bold text-emerald-950 dark:text-emerald-200">Key Terms & Definitions</div>
                    <div className="text-[11px] text-emerald-900/70 dark:text-emerald-300/70 mt-0.5 leading-snug">Glossary of vital terminology to memorize</div>
                  </div>
                </button>

                <button
                  onClick={() => handleSendMessage("Can you explain the hardest concept from this material in simple terms with an analogy?")}
                  className="p-4 rounded-xl border border-purple-200/80 dark:border-purple-800/40 bg-purple-50/70 dark:bg-purple-950/20 hover:shadow-xs transition-all text-left flex items-start gap-3 group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-8 h-8 bg-purple-200/40 dark:bg-purple-800/20 rounded-bl-xl pointer-events-none" />
                  <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <div>
                    <div className="text-xs font-bold text-purple-950 dark:text-purple-200">Simplify Confusing Topics</div>
                    <div className="text-[11px] text-purple-900/70 dark:text-purple-300/70 mt-0.5 leading-snug">Clear explanations using analogies & breakdowns</div>
                  </div>
                </button>
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 max-w-3xl ${
                  msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border shadow-2xs ${
                    msg.role === 'user'
                      ? 'bg-secondary text-foreground/80 border-border'
                      : 'bg-primary/15 text-primary border-primary/25'
                  }`}
                >
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div className="space-y-2 min-w-0 max-w-[85%]">
                  <div
                    className={`p-4 rounded-2xl text-sm leading-relaxed shadow-xs relative group ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-tr-xs'
                        : 'bg-card border border-border/90 rounded-tl-xs text-foreground'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap font-sans">{msg.content}</p>
                    ) : (
                      <div className="prose prose-sm dark:prose-invert max-w-none space-y-2.5">
                        {msg.content ? (
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        ) : msg.isStreaming ? (
                          <div className="flex items-center gap-2 text-muted-foreground py-1 text-xs">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                            <span>Thinking & consulting your study notes...</span>
                          </div>
                        ) : null}
                        {msg.isStreaming && msg.content && (
                          <span className="inline-block w-1.5 h-3.5 bg-primary/70 ml-0.5 animate-pulse rounded-full align-middle" />
                        )}
                      </div>
                    )}

                    {/* Copy Button for Assistant responses */}
                    {msg.role === 'assistant' && (
                      <button
                        onClick={() => handleCopy(msg.content, idx)}
                        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg bg-secondary/80 hover:bg-secondary text-muted-foreground hover:text-foreground transition-all border border-border/50"
                        title="Copy note"
                      >
                        {copiedIndex === idx ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Sources Citation Bar */}
                  {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 px-1">
                      <span className="text-[11px] text-muted-foreground font-medium">Sources used:</span>
                      {msg.sources.map((s, sIdx) => (
                        <span
                          key={sIdx}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold bg-secondary text-foreground/80 border border-border/80 px-2 py-0.5 rounded-md shadow-2xs"
                        >
                          <FileText className="w-3 h-3 text-primary" />
                          {s.documentTitle}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Suggested Follow-up Questions */}
                  {msg.role === 'assistant' && msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                    <div className="pt-2 flex flex-wrap gap-1.5">
                      {msg.suggestedQuestions.map((q, qIdx) => (
                        <button
                          key={qIdx}
                          onClick={() => handleSendMessage(q)}
                          className="text-[11px] bg-card hover:bg-primary/10 hover:text-primary text-muted-foreground hover:border-primary/30 border border-border rounded-lg px-2.5 py-1 transition-all text-left flex items-center gap-1 shadow-2xs"
                        >
                          <span>💡</span>
                          <span>{q}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-card border-t border-border">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2 max-w-4xl mx-auto relative"
          >
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={
                selectedDoc 
                  ? `Ask a question about "${selectedDoc.title}"...` 
                  : "Ask anything about your study notes..."
              }
              className="w-full pr-12 py-6 bg-secondary/30 border border-border focus-visible:ring-2 focus-visible:ring-primary/20 rounded-xl text-sm"
            />
            {isLoading ? (
              <Button
                type="button"
                size="icon"
                onClick={handleStopGeneration}
                title="Stop generating"
                className="absolute right-1.5 rounded-lg bg-destructive hover:bg-destructive/90 text-destructive-foreground shadow-xs transition-transform active:scale-95"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                disabled={!inputMessage.trim()}
                className="absolute right-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs transition-transform active:scale-95"
              >
                <Send className="w-4 h-4" />
              </Button>
            )}
          </form>
          <div className="text-center mt-2">
            <span className="text-[11px] text-muted-foreground">
              StudyInk AI answers are grounded strictly in your uploaded materials.
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
