'use client';

import { useEffect, useState, useCallback } from "react";
import { FileCard } from "@/components/ui/file-card";
import { Button } from "@/components/ui/button";
import { Search, Filter, Loader2, Trash2, RefreshCw, Sparkles, BookOpen, Upload } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import Link from "next/link";
import { useDocumentStore, DocumentRecord } from "@/lib/store/useDocumentStore";
import { deleteDocument, fetchDocuments } from "@/app/actions/documents";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";

function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function getFileTypeCategory(type: string, name: string) {
  if (type.includes('pdf')) return 'pdf';
  if (type.includes('word') || name.endsWith('.docx')) return 'docx';
  if (type.includes('presentation') || name.endsWith('.pptx')) return 'pptx';
  if (type.includes('image')) return 'image';
  return 'txt';
}

export function DocumentsClient({ initialDocuments }: { initialDocuments: DocumentRecord[] }) {
  const { documents, setDocuments, removeDocument, updateDocumentStatus } = useDocumentStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isReprocessing, setIsReprocessing] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Initialize store with server data
  useEffect(() => {
    setDocuments(initialDocuments);
  }, [initialDocuments, setDocuments]);

  // Refresh helper
  const refreshDocumentsList = useCallback(async () => {
    const res = await fetchDocuments();
    if (res.documents) {
      setDocuments(res.documents);
    }
  }, [setDocuments]);

  // Manual refresh handler
  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshDocumentsList();
    } finally {
      setIsRefreshing(false);
    }
  };

  // Auto-polling when any document is in 'processing' or 'uploading' status
  useEffect(() => {
    const hasPendingDocs = documents.some(
      doc => doc.status === 'processing' || doc.status === 'uploading'
    );

    if (!hasPendingDocs) return;

    const interval = setInterval(async () => {
      await refreshDocumentsList();
    }, 3000);

    return () => clearInterval(interval);
  }, [documents, refreshDocumentsList]);

  const handleDelete = async (id: string, storagePath: string) => {
    setIsDeleting(id);
    try {
      const result = await deleteDocument(id, storagePath);
      if (result.success) {
        removeDocument(id);
      }
    } catch (error) {
      console.error("Failed to delete document:", error);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleReprocess = async (id: string) => {
    setIsReprocessing(id);
    updateDocumentStatus(id, 'processing');
    try {
      const res = await fetch('/api/documents/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: id }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        updateDocumentStatus(id, 'failed');
      } else {
        updateDocumentStatus(id, 'ready');
      }
    } catch (err) {
      console.error("Reprocess error:", err);
      updateDocumentStatus(id, 'failed');
    } finally {
      setIsReprocessing(null);
      await refreshDocumentsList();
    }
  };

  const filteredDocs = documents.filter(doc => 
    doc.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search documents by name, content, or subject..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-card border border-border/80 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/15 focus:border-primary/40 transition-all shadow-2xs placeholder:text-muted-foreground/60"
          />
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleManualRefresh} 
            disabled={isRefreshing}
            className="rounded-xl gap-2 shadow-2xs"
          >
            <RefreshCw className={`w-4 h-4 text-primary ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" className="rounded-xl gap-2 shadow-2xs">
            <Filter className="w-4 h-4 text-muted-foreground" /> Filter
          </Button>
        </div>
      </div>

      {documents.length > 0 ? (
        filteredDocs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredDocs.map((doc) => (
              <div key={doc.id} className="relative group">
                <FileCard 
                  title={doc.title} 
                  type={getFileTypeCategory(doc.file_type, doc.file_name) as any} 
                  date={new Date(doc.created_at).toLocaleDateString()} 
                  size={formatBytes(doc.file_size)} 
                  status={doc.status as any}
                  summary={doc.summary}
                />
                
                {/* Actions overlay/dropdown */}
                <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                  <DropdownMenu>
                    <DropdownMenuTrigger className="p-1.5 bg-[#FAF7EE]/90 dark:bg-[#1E1B18]/90 backdrop-blur rounded-lg border border-[#E2D8C7] dark:border-[#383129] text-[#7A6C5D] dark:text-[#A89C8F] hover:text-[#251E17] dark:hover:text-[#F3EEE7] shadow-xs transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {(doc.status === 'failed' || doc.status === 'processing') && (
                        <DropdownMenuItem 
                          className="text-primary focus:bg-primary/10 focus:text-primary cursor-pointer font-medium"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReprocess(doc.id);
                          }}
                          disabled={isReprocessing === doc.id}
                        >
                          {isReprocessing === doc.id ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Sparkles className="w-4 h-4 mr-2" />
                          )}
                          Retry AI Processing
                        </DropdownMenuItem>
                      )}
                      
                      <DropdownMenuItem 
                        className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer font-medium"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(doc.id, doc.storage_path);
                        }}
                        disabled={isDeleting === doc.id}
                      >
                        {isDeleting === doc.id ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4 mr-2" />
                        )}
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Search}
            title="No matching study materials"
            description={`We couldn't find any documents matching "${searchQuery}". Try a different keyword or subject.`}
            action={
              <Button variant="outline" onClick={() => setSearchQuery("")} className="rounded-xl">
                Clear Search
              </Button>
            }
          />
        )
      ) : (
        <EmptyState 
          icon={BookOpen}
          tapeColor="amber"
          title="Your study shelf is empty" 
          description="Upload your lecture slides, textbook chapters, or notes to start chatting, generating flashcards, and taking AI practice quizzes."
          studyTip="PDFs with clear headings and lecture notes yield the highest-yield flashcard decks!"
          action={
            <Link href="/dashboard/documents/upload">
              <Button className="rounded-xl gap-2 shadow-xs">
                <Upload className="w-4 h-4" /> Upload Study Material
              </Button>
            </Link>
          }
        />
      )}
    </>
  );
}

