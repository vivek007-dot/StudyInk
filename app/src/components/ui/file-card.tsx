import { FileText, MoreVertical, FileArchive, Image as ImageIcon, Presentation, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface FileCardProps {
  title: string;
  type: "pdf" | "docx" | "pptx" | "txt" | "image";
  date: string;
  size: string;
  status?: "ready" | "processing" | "failed" | "uploading";
  className?: string;
}

export function FileCard({ title, type, date, size, status = "ready", className }: FileCardProps) {
  const getIcon = () => {
    switch (type) {
      case "pdf": return <FileText className="w-8 h-8 text-red-400" strokeWidth={1.5} />;
      case "docx": return <FileText className="w-8 h-8 text-blue-400" strokeWidth={1.5} />;
      case "pptx": return <Presentation className="w-8 h-8 text-orange-400" strokeWidth={1.5} />;
      case "image": return <ImageIcon className="w-8 h-8 text-green-400" strokeWidth={1.5} />;
      default: return <FileArchive className="w-8 h-8 text-gray-400" strokeWidth={1.5} />;
    }
  };

  return (
    <div className={cn(
      "group relative flex flex-col p-4 bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-all cursor-pointer",
      className
    )}>
      {/* Decorative tape/pin */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-3 bg-secondary border border-border/50 rotate-[-2deg] opacity-80" />

      <div className="flex justify-between items-start mb-4 mt-2">
        <div className="p-2 bg-secondary/50 rounded-lg group-hover:bg-secondary transition-colors">
          {getIcon()}
        </div>
        <button className="text-muted-foreground hover:text-foreground p-1" aria-label="Options">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 flex flex-col">
        <h4 className="font-medium text-base line-clamp-1 mb-1 font-sans">{title}</h4>
        <div className="flex items-center gap-2 mt-auto text-xs text-muted-foreground pt-3">
          <span>{date}</span>
          <span>•</span>
          <span>{size}</span>
        </div>
      </div>
      
      <div className="absolute top-2 left-2">
        {status === "processing" && (
          <Badge variant="secondary" className="text-[10px] font-mono bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center gap-1">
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
          <Badge variant="outline" className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/5">
            ready
          </Badge>
        )}
      </div>
    </div>
  );
}

