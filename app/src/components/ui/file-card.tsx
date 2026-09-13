import { FileText, MoreVertical, FileArchive, Image as ImageIcon, Presentation } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface FileCardProps {
  title: string;
  type: "pdf" | "docx" | "pptx" | "txt" | "image";
  date: string;
  size: string;
  status?: "ready" | "processing" | "failed";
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
        <button className="text-muted-foreground hover:text-foreground p-1">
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
      
      {status !== "ready" && (
        <div className="absolute top-2 left-2">
           <Badge variant={status === "processing" ? "secondary" : "destructive"} className="text-[10px] font-mono">
            {status}
           </Badge>
        </div>
      )}
    </div>
  );
}
