'use client';

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { UploadCloud, AlertCircle, Loader2, CheckCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { createDocumentRecord } from "@/app/actions/documents";
import { useDocumentStore } from "@/lib/store/useDocumentStore";

export default function UploadPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const addDocument = useDocumentStore(state => state.addDocument);
  const updateDocumentStatus = useDocumentStore(state => state.updateDocumentStatus);
  const supabase = createClient();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setError("File is too large. Maximum size is 10MB.");
      return;
    }

    // Validate type
    const allowedTypes = [
      'application/pdf', 
      'text/plain', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ];
    if (!allowedTypes.includes(file.type) && !file.name.endsWith('.md')) {
      setError("Unsupported file format. Please upload PDF, TXT, DOCX, or PPTX.");
      return;
    }

    setIsUploading(true);
    setError(null);
    setProgress(20);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Generate a unique file name to avoid collisions
      const fileExt = file.name.split('.').pop();
      const uniqueFileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${uniqueFileName}`;

      setProgress(40);

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      setProgress(60);

      // Create database record
      const result = await createDocumentRecord({
        title: file.name.replace(`.${fileExt}`, ''),
        file_name: file.name,
        file_type: file.type || 'text/plain',
        file_size: file.size,
        storage_path: filePath
      });

      if (result.error) throw new Error(result.error);
      
      if (result.document) {
        addDocument(result.document);
        
        setProgress(80);
        
        // Add a small delay to allow Supabase Storage to fully propagate the file across nodes
        // This prevents the 'bad XRef entry' error where the backend downloads a partial file
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Fast instant text processing
        const processRes = await fetch('/api/documents/process', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ documentId: result.document.id }),
        });

        if (processRes.ok) {
          updateDocumentStatus(result.document.id, 'ready');
        } else {
          const errData = await processRes.json().catch(() => ({}));
          console.warn("Document process warning:", errData);
        }
      }

      setProgress(100);
      setSuccess(true);
      
      // Redirect to documents dashboard smoothly
      setTimeout(() => {
        router.push('/dashboard/documents');
      }, 600);

    } catch (err: any) {
      console.error("Upload error:", err);
      setError(err.message || "An error occurred during upload.");
      setIsUploading(false);
      setProgress(0);
    }
  };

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

      <div 
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={`bg-card border-2 border-dashed ${error ? 'border-destructive' : 'border-border hover:border-primary/50'} rounded-2xl p-12 flex flex-col items-center justify-center text-center relative overflow-hidden transition-colors ${isUploading ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer group'}`}
      >
        <div className="absolute inset-0 bg-secondary/5 group-hover:bg-secondary/10 transition-colors pointer-events-none" />
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileSelect} 
          className="hidden" 
          accept=".pdf,.txt,.md,.docx,.pptx"
          disabled={isUploading || success}
        />
        
        {success ? (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-6">
              <CheckCircle className="w-8 h-8" strokeWidth={2} />
            </div>
            <h3 className="text-xl font-bold mb-2">Upload complete!</h3>
            <p className="text-muted-foreground text-sm">Redirecting to your documents...</p>
          </>
        ) : isUploading ? (
          <>
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-6 animate-pulse">
              <Loader2 className="w-8 h-8 animate-spin" strokeWidth={2} />
            </div>
            <h3 className="text-xl font-bold mb-2">
              {progress < 50 ? "Uploading file..." : progress < 80 ? "Extracting text..." : "Preparing study materials..."}
            </h3>
            <p className="text-muted-foreground text-xs mb-4">
              {progress < 80 ? "Uploading to secure storage" : "Parsing content for instant AI study chat"}
            </p>
            <div className="w-64 h-2 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </>
        ) : (
          <>
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
              <UploadCloud className="w-8 h-8" strokeWidth={1.5} />
            </div>
            <h3 className="text-xl font-bold mb-2">Drag & drop files here</h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-sm">
              or click to browse your computer. We&apos;ll automatically process the text and prepare it for AI chat.
            </p>
            <Button className="rounded-xl px-8 shadow-sm">Browse Files</Button>
          </>
        )}
      </div>
      
      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-xl text-destructive text-sm flex gap-2 items-start">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="bg-secondary/30 rounded-xl p-4 border border-border flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="text-sm text-foreground/80">
          <p className="font-semibold mb-1">Upload tips</p>
          <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
            <li>Ensure PDFs contain text and aren&apos;t just scanned images (OCR coming soon).</li>
            <li>Instant processing supports PDFs, Word documents, and text files.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
