import { Button } from "@/components/ui/button";
import { UploadCloud, File, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function UploadPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12 mt-8">
      <div className="flex items-center gap-2 mb-8">
        <Link href="/dashboard/documents" className="text-muted-foreground hover:text-foreground">Documents</Link>
        <span className="text-muted-foreground">/</span>
        <span className="font-medium">Upload</span>
      </div>

      <div>
        <h1 className="text-3xl font-bold font-sans">Upload Study Material</h1>
        <p className="text-muted-foreground mt-1">Supported formats: PDF, DOCX, PPTX, TXT (Max 10MB)</p>
      </div>

      <div className="bg-card border-2 border-dashed border-border rounded-2xl p-12 flex flex-col items-center justify-center text-center relative overflow-hidden group hover:border-primary/50 transition-colors cursor-pointer">
        <div className="absolute inset-0 bg-secondary/10 group-hover:bg-secondary/20 transition-colors pointer-events-none" />
        
        <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
          <UploadCloud className="w-8 h-8" strokeWidth={1.5} />
        </div>
        
        <h3 className="text-xl font-bold mb-2">Drag & drop files here</h3>
        <p className="text-muted-foreground text-sm mb-6 max-w-sm">
          or click to browse your computer. We'll automatically process the text and prepare it for AI chat.
        </p>
        
        <Button className="rounded-xl px-8 shadow-sm">Browse Files</Button>
      </div>
      
      <div className="bg-secondary/30 rounded-xl p-4 border border-border flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="text-sm text-foreground/80">
          <p className="font-semibold mb-1">Upload tips</p>
          <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
            <li>Ensure PDFs contain text and aren't just scanned images (OCR coming soon).</li>
            <li>Large files over 50 pages might take up to a minute to process.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
