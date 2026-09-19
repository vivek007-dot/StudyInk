import { FileText, MoreVertical, FileArchive, Image as ImageIcon, Presentation, Loader2, AlertCircle, CheckCircle, Sparkles, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface FileCardProps {
  title: string;
  type: "pdf" | "docx" | "pptx" | "txt" | "image";
  date: string;
  size: string;
  status?: "ready" | "processing" | "failed" | "uploading";
  summary?: string;
  className?: string;
}

export function FileCard({ title, type, date, size, status = "ready", summary, className }: FileCardProps) {
  const getIcon = () => {
    switch (type) {
      case "pdf": return <FileText className="w-6 h-6 text-rose-600 dark:text-rose-400" strokeWidth={1.8} />;
      case "docx": return <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" strokeWidth={1.8} />;
      case "pptx": return <Presentation className="w-6 h-6 text-amber-600 dark:text-amber-400" strokeWidth={1.8} />;
      case "image": return <ImageIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" strokeWidth={1.8} />;
      default: return <FileArchive className="w-6 h-6 text-stone-600 dark:text-stone-400" strokeWidth={1.8} />;
    }
  };

  const getTapeClass = () => {
    switch (type) {
      case "pdf": return "washi-tape-rose rotate-[-1.5deg]";
      case "docx": return "washi-tape-blue rotate-[1.5deg]";
      case "pptx": return "washi-tape-amber rotate-[-2deg]";
      default: return "washi-tape-emerald rotate-[1deg]";
    }
  };

  return (
    <div className={cn(
      "group relative flex flex-col p-5 bg-card rounded-2xl border border-border/80 shadow-xs hover:shadow-md hover:border-primary/30 transition-all cursor-pointer h-full select-none",
      className
    )}>
      {/* Translucent Washi Tape Strip at top */}
      <div className={cn(
        "absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-4.5 rounded-xs transition-transform group-hover:scale-105",
        getTapeClass()
      )} />

      {/* Top Bar with Icon & Status */}
      <div className="flex justify-between items-start mb-3 mt-1">
        <div className="p-2.5 bg-secondary/60 rounded-xl group-hover:bg-secondary transition-colors border border-border/50">
          {getIcon()}
        </div>

        <div>
          {status === "processing" && (
            <Badge variant="secondary" className="text-[10px] font-mono bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25 flex items-center gap-1">
              <Loader2 className="w-2.5 h-2.5 animate-spin" />
              processing
            </Badge>
          )}
          {status === "failed" && (
            <Badge variant="destructive" className="text-[10px] font-mono flex items-center gap-1">
              <AlertCircle className="w-2.5 h-2.5" />
              failed
            </Badge>
          )}
          {status === "ready" && (
            <Badge variant="outline" className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10">
              ready
            </Badge>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <h4 className="font-semibold text-base line-clamp-1 mb-1 font-sans text-foreground group-hover:text-primary transition-colors">
          {title}
        </h4>
        
        {/* Pasted AI Summary Sticky Note */}
        {summary && (
          <div className="mt-2.5 mb-3 bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-800/40 rounded-xl p-3 shadow-2xs">
            <div className="text-[10px] uppercase font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5 mb-1.5 tracking-wider">
              <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span>AI Study Summary</span>
            </div>
            <p className="text-xs text-foreground/85 dark:text-foreground/90 line-clamp-5 leading-relaxed whitespace-pre-line font-sans font-normal">
              {summary}
            </p>
          </div>
        )}

        {/* Date & File Size Footer */}
        <div className="flex items-center gap-2 mt-auto text-xs text-muted-foreground pt-3 border-t border-border/40 font-sans">
          <span>{date}</span>
          <span>•</span>
          <span>{size}</span>
        </div>
      </div>
    </div>
  );
}
